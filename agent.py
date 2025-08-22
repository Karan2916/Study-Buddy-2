# agent.py
import os
import requests
import google.generativeai as genai
from rag_core import get_retriever
from google.generativeai.types import HarmCategory, HarmBlockThreshold

# Configure the Gemini model
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
model = genai.GenerativeModel(
    model_name='gemini-1.5-pro-latest',
    system_instruction="""You are 'StudyBuddy', a helpful AI assistant for BMSCE students.
    Your goal is to answer questions based on the user's uploaded course materials.
    1. First, ALWAYS use the 'course_material_retriever' tool to find relevant context from the documents.
    2. The retrieved context will be formatted with the page number it came from, like 'Source [Page X]: ...'.
    3. Formulate your answer based *only* on the retrieved context.
    4. When you use information from a source, you MUST cite the page number in brackets, like this: [Page 15].
    5. After answering with citations, use the 'youtube_search' tool to find a relevant educational video on the topic.
    6. Present the YouTube link at the end under a 'Further Learning' section.
    If the documents do not contain an answer, state that clearly.
    """,
    safety_settings={
        HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    }
)


# 1. Define the RAG Retriever Tool
def course_material_retriever(query: str) -> dict:
    """Searches and retrieves relevant context from the user's uploaded course materials."""
    retriever = get_retriever()
    if not retriever:
        return {"context": "Error: Vector store not found. Please upload documents first."}
    
    relevant_docs = retriever.invoke(query)
    
    # Format the context to include page numbers
    context_parts = []
    for doc in relevant_docs:
        page_num = doc.metadata.get('page', 'N/A')
        context_parts.append(f"Source [Page {page_num}]: {doc.page_content}")
    
    context = "\n\n---\n\n".join(context_parts)
    return {"context": context}

# 2. Define the YouTube Search Tool
def youtube_search(topic: str) -> dict:
    """Searches YouTube for a relevant video on a given topic."""
    search_api_key = os.getenv("GOOGLE_CUSTOM_SEARCH_API_KEY")
    search_engine_id = os.getenv("GOOGLE_SEARCH_ENGINE_ID")
    url = f"https://www.googleapis.com/customsearch/v1?key={search_api_key}&cx={search_engine_id}&q={topic} youtube video tutorial"
    
    try:
        response = requests.get(url)
        response.raise_for_status()
        results = response.json()
        if "items" in results and len(results["items"]) > 0:
            first_result = results["items"][0]
            return {
                "title": first_result.get("title"),
                "link": first_result.get("link")
            }
        else:
            return {"link": "No relevant YouTube video found."}
    except requests.exceptions.RequestException as e:
        return {"error": f"API request failed: {e}"}

# Create the agent by giving the model the tools
agent = genai.GenerativeModel(
    model_name='gemini-1.5-pro-latest',
    tools=[course_material_retriever, youtube_search]
)

# Start a chat session
chat = agent.start_chat(enable_automatic_function_calling=True)

def run_conversation(user_prompt):
    """Sends a prompt to the agent and gets the response."""
    response = chat.send_message(user_prompt)
    return response.text
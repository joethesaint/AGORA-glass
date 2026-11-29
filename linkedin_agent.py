import os
import google.generativeai as genai
from typing import List, Dict

# Set your API key here or via environment variable
# os.environ["GEMINI_API_KEY"] = "your_api_key_here"

def initialize_llm():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("⚠️ Warning: GEMINI_API_KEY environment variable not set.")
        print("Please set it to run the automatic generation (e.g., export GEMINI_API_KEY='your_key')")
        return None
    
    genai.configure(api_key=api_key)
    # Using Gemini 1.5 Pro for complex text generation and formatting
    model = genai.GenerativeModel('gemini-1.5-pro')
    return model

def generate_linkedin_article_agent(model, project_name: str, tagline: str, features: List[Dict], team_members: List[Dict], screenshot_descriptions: List[str]):
    """
    Uses an LLM to automatically write a highly engaging LinkedIn article based on the raw project data.
    """
    
    prompt = f"""
    You are an expert Developer Relations (DevRel) and Technical Marketing Agent. 
    Your task is to write a highly engaging, professional, and visually structured LinkedIn article about a software project called '{project_name}'.
    
    Project Tagline: {tagline}
    
    Here is the raw data you need to synthesize into a compelling narrative:
    
    1. SPECIAL FEATURES (Explain why these are technically impressive):
    {features}
    
    2. TEAM CONTRIBUTIONS (Praise each person individually for their specific work):
    {team_members}
    
    3. SCREENSHOT RECORDS (Create explicit placeholder blocks where the user can insert the actual images, and write engaging captions for them based on these descriptions):
    {screenshot_descriptions}
    
    OUTPUT REQUIREMENTS:
    - Use GitHub-style markdown.
    - Tone: Professional, enthusiastic, and highly technical yet accessible. Use emojis tastefully.
    - Structure:
        - Introduction: 2-3 paragraphs hooking the reader with the problem the project solves.
        - ✨ Special Features: Intro to the tech highlights followed by bullet points.
        - 📸 In Action (Screenshot Records): Include markdown blockquotes for the image placeholders and captions.
        - 👥 The Team & Contributions: Highlight each member's role and what they accomplished.
        - 🔮 What's Next?: A strong concluding paragraph with a Call to Action.
    
    Do not output anything other than the final markdown article.
    """
    
    print("🤖 Agent is thinking and drafting the article... (This may take a few seconds)")
    response = model.generate_content(prompt)
    return response.text


if __name__ == "__main__":
    # Example usage based on AGORA-glass
    project = "AGORA-glass"
    tagline = "The Glass-Box Sentinel for Perpetual Futures"
    features = [
        {"name": "Sync-First Protocol", "description": "Ensuring synchronization across the team."},
        {"name": "Glass-Box Transparency", "description": "Every risk decision generates a hashed reasoning trace pinned to the Arc blockchain."},
        {"name": "Sub-500ms Rescue", "description": "Optimized rescue logic using asyncio and Arc's fast finality."}
    ]
    team = [
        {"name": "Joe", "role": "Backend Engineer", "contribution": "Finalized the Python agent loop, implemented the VaultService, and aligned ports."},
        {"name": "Ayo", "role": "Smart Contract Engineer", "contribution": "Implemented AttributionRegistry, Vault, ERC-8004 Identity, and ERC-8183 Job Settlement."},
        {"name": "Andy", "role": "Frontend Engineer", "contribution": "Built the Next.js dashboard and real Web3 connectivity."},
        {"name": "Lani", "role": "DevRel", "contribution": "Managed traction updates and product strategy via arc-canteen."}
    ]
    screenshots = [
        "The main Next.js dashboard showing live 'Glass-Box' transparency auditing.",
        "Arc Network explorer showing a pinned reasoning hash for a risk decision.",
        "Circle Gateway dashboard confirming USDC movement during a rescue execution."
    ]

    model = initialize_llm()
    
    if model:
        final_article = generate_linkedin_article_agent(model, project, tagline, features, team, screenshots)
        print("\n" + "="*50)
        print("✅ AUTOMATICALLY GENERATED LINKEDIN ARTICLE:")
        print("="*50 + "\n")
        print(final_article)
    else:
        print("\nCould not initialize LLM. Please provide an API key to enable agentic generation.")

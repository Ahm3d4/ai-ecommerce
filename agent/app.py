import inspect
import os
import sys
import re
import gradio as gr
import pandas as pd
import requests

# This file is a separate benchmark/evaluation runner. The production shopping
# assistant is served by main.py and uses the graph in graph.py.
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.agents import create_agent
from langchain_community.tools import DuckDuckGoSearchRun
from langchain_core.messages import HumanMessage
from langchain_core.tools import tool
from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint
from langchain_groq import ChatGroq

# --- Constants ---
# Hugging Face provides benchmark questions and accepts submitted answers here.
DEFAULT_API_URL = "https://agents-course-unit4-scoring.hf.space"


# ==============================================================================
# TOOLS
# ==============================================================================
_ddg = DuckDuckGoSearchRun()

@tool
def safe_search(query: str) -> str:
    """Search the web for up-to-date facts, historical records, and numbers.
    Input should be concise keywords without quotes.
    """
    try:
        # Normalize queries before searching because some terms can trigger
        # unreliable third-party mirrors or poorly formatted requests.
        # Strip quotes and 'wikipedia' triggers that trigger broken Wikipedia mirrors
        clean_q = re.sub(r'["\']', '', query).replace("wikipedia", "").strip()
        res = _ddg.run(clean_q)
        return str(res)
    except Exception:
        try:
            # Retry with only the first few terms if the original search fails.
            # Fallback to direct terms if specialized query fails
            fallback_q = " ".join(query.split()[:4])
            return str(_ddg.run(fallback_q))
        except Exception as e:
            return f"Search unavailable ({e}). Rely on your internal knowledge."

@tool
def python_calculator(expression: str) -> str:
  """Safely evaluates a Python arithmetic expression and returns the numerical result.

  Use this for any mathematical operations, counting, ratios, or percentages.
  """
  try:
    # Restrict eval's globals and expose only arithmetic-related built-ins.
    allowed = {
        "__builtins__": None,
        "round": round,
        "abs": abs,
        "min": min,
        "max": max,
        "sum": sum,
        "pow": pow,
        "int": int,
        "float": float,
    }
    clean_expr = expression.strip().replace("^", "**")
    result = eval(clean_expr, allowed, {})
    return str(result)
  except Exception as e:
    return f"Calculation error: {e}"


# ==============================================================================
# BASIC AGENT DEFINITION
# ==============================================================================
class BasicAgent:

  def __init__(self):
    print("BasicAgent initialized ")
    # Credentials must come from the environment rather than source code.
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    if not gemini_api_key:
      raise RuntimeError("GEMINI_API_KEY is not configured.")

    chat = ChatGoogleGenerativeAI(
            model="gemini-3.5-flash-lite",
            temperature=0.0,
            google_api_key=gemini_api_key,
    )
    tools = [python_calculator, safe_search]

    system_prompt = (
        "You are a factual benchmark evaluation agent solving GAIA tasks.\n"
        "Rules:\n"
        "1. Use search to verify dates, historical events, proper nouns, and"
        " facts.\n"
        "2. Use python_calculator for ANY numerical calculations.\n"
        "3. Output ONLY the raw final answer (a number, name, code, or short"
        " phrase).\n"
        "4. NEVER include polite filler, explanations, or prefixes like 'The"
        " answer is'.\n"
        "5. Do NOT add trailing punctuation, bullet points, or markdown"
        " formatting."
    )

    self.agent = create_agent(
        model=chat,
        tools=tools,
        system_prompt=system_prompt,
    )

  def __call__(self, question: str) -> str:
        print(f"Agent received question (first 50 chars): {question[:50]}...")
        try:
            # LangChain agents exchange messages in a state dictionary.
            initial_state = {"messages": [HumanMessage(content=question)]}
            response = self.agent.invoke(initial_state)

            final_message = response["messages"][-1]
            content = final_message.content

            # Handle Gemini's list of content blocks
            if isinstance(content, list):
                text_parts = [
                    item["text"] for item in content 
                    if isinstance(item, dict) and "text" in item
                ]
                raw_answer = " ".join(text_parts).strip()
            else:
                raw_answer = str(content).strip()

            # Clean formatting for exact-match grading
            cleaned_answer = raw_answer.strip(" '\"`*")
            if cleaned_answer.endswith("."):
                cleaned_answer = cleaned_answer[:-1].strip()

            print(f"Agent returning answer: {cleaned_answer}")
            return cleaned_answer
        except Exception as e:
            print(f"Error running agent: {e}")
            return "N/A"


# ==============================================================================
# RUNNER & SUBMISSION
# ==============================================================================
def run_and_submit_all(profile: gr.OAuthProfile | None):
  """Fetches all questions, runs the BasicAgent on them, submits all answers,

  and displays the results.
  """
  # The profile identifies the submitter when the Gradio login is available.
  space_id = os.getenv("SPACE_ID", "Ahm3d4/Final_Assignment")

  if profile:
    username = f"{profile.username}"
    print(f"User logged in: {username}")
  else:
    username = os.getenv("HF_USERNAME", "Ahm3d4")
    print(f"Using fallback username: {username}")

  api_url = DEFAULT_API_URL
  questions_url = f"{api_url}/questions"
  submit_url = f"{api_url}/submit"

  try:
    # Initialize once so all benchmark questions reuse the same agent.
    agent = BasicAgent()
  except Exception as e:
    print(f"Error instantiating agent: {e}")
    return f"Error initializing agent: {e}", None

  agent_code = f"https://huggingface.co/spaces/{space_id}/tree/main"
  print(f"Agent repository URL: {agent_code}")

  print(f"Fetching questions from: {questions_url}")
  try:
    response = requests.get(questions_url, timeout=15)
    response.raise_for_status()
    questions_data = response.json()
    if not questions_data:
      print("Fetched questions list is empty.")
      return "Fetched questions list is empty or invalid format.", None
    print(f"Fetched {len(questions_data)} questions.")
  except requests.exceptions.RequestException as e:
    print(f"Error fetching questions: {e}")
    return f"Error fetching questions: {e}", None
  except requests.exceptions.JSONDecodeError as e:
    print(f"Error decoding JSON response from questions endpoint: {e}")
    print(f"Response text: {response.text[:500]}")
    return f"Error decoding server response for questions: {e}", None
  except Exception as e:
    print(f"An unexpected error occurred fetching questions: {e}")
    return f"An unexpected error occurred fetching questions: {e}", None

  results_log = []
  answers_payload = []
  print(f"Running agent on {len(questions_data)} questions...")

  for item in questions_data:
    task_id = item.get("task_id")
    question_text = item.get("question")
    file_name = item.get("file_name")

    if not task_id or question_text is None:
      print(f"Skipping item with missing task_id or question: {item}")
      continue

    prompt_input = question_text
    if file_name:
      # The benchmark expects file context to be included as a URL in the prompt.
      file_url = f"{DEFAULT_API_URL}/files/{task_id}"
      prompt_input += (
          f"\n(Note: An associated file '{file_name}' is available at"
          f" {file_url})"
      )


        # ... (keep existing prompt_input logic) ...
    try:
          submitted_answer = agent(prompt_input)
          answers_payload.append({"task_id": task_id, "submitted_answer": submitted_answer})
          results_log.append({"Task ID": task_id, "Question": question_text, "Submitted Answer": submitted_answer})
    except Exception as e:
          print(f"Error running agent on task {task_id}: {e}")
          results_log.append({"Task ID": task_id, "Question": question_text, "Submitted Answer": f"AGENT ERROR: {e}"})

        # Avoid Gemini 429 quota exhaustion
    import time
    time.sleep(5)
    

  if not answers_payload:
    print("Agent did not produce any answers to submit.")
    return "Agent did not produce any answers to submit.", pd.DataFrame(
        results_log
    )

  submission_data = {
      "username": username.strip(),
      "agent_code": agent_code,
      "answers": answers_payload,
  }
  status_update = (
      f"Agent finished. Submitting {len(answers_payload)} answers for user"
      f" '{username}'..."
  )
  print(status_update)

  print(f"Submitting {len(answers_payload)} answers to: {submit_url}")
  try:
    response = requests.post(submit_url, json=submission_data, timeout=60)
    response.raise_for_status()
    result_data = response.json()
    final_status = (
        f"Submission Successful!\nUser: {result_data.get('username')}\nOverall"
        f" Score: {result_data.get('score', 'N/A')}%\n("
        f"{result_data.get('correct_count', '?')}/{result_data.get('total_attempted', '?')}"
        " correct)\n"
        f"Message: {result_data.get('message', 'No message received.')}"
    )
    print("Submission successful.")
    results_df = pd.DataFrame(results_log)
    return final_status, results_df
  except requests.exceptions.HTTPError as e:
    error_detail = f"Server responded with status {e.response.status_code}."
    try:
      error_json = e.response.json()
      error_detail += f" Detail: {error_json.get('detail', e.response.text)}"
    except requests.exceptions.JSONDecodeError:
      error_detail += f" Response: {e.response.text[:500]}"
    status_message = f"Submission Failed: {error_detail}"
    print(status_message)
    results_df = pd.DataFrame(results_log)
    return status_message, results_df
  except requests.exceptions.Timeout:
    status_message = "Submission Failed: The request timed out."
    print(status_message)
    results_df = pd.DataFrame(results_log)
    return status_message, results_df
  except requests.exceptions.RequestException as e:
    status_message = f"Submission Failed: Network error - {e}"
    print(status_message)
    results_df = pd.DataFrame(results_log)
    return status_message, results_df
  except Exception as e:
    status_message = f"An unexpected error occurred during submission: {e}"
    print(status_message)
    results_df = pd.DataFrame(results_log)
    return status_message, results_df


# ==============================================================================
# GRADIO INTERFACE
# ==============================================================================
with gr.Blocks() as demo:
  gr.Markdown("# Basic Agent Evaluation Runner")
  gr.Markdown("""
        **Instructions:**
        1. Log in to your Hugging Face account using the button below.
        2. Click 'Run Evaluation & Submit All Answers' to fetch questions, run your agent, submit answers, and see the score.
        ---
        **Disclaimers:**
        Once clicking the submit button, it will take several minutes to run the agent through all benchmark questions.
        """)
  gr.LoginButton()
  run_button = gr.Button("Run Evaluation & Submit All Answers")
  status_output = gr.Textbox(
      label="Run Status / Submission Result", lines=5, interactive=False
  )
  results_table = gr.DataFrame(label="Questions and Agent Answers", wrap=True)

  run_button.click(
      fn=run_and_submit_all, outputs=[status_output, results_table]
  )

if __name__ == "__main__":
  print("\n" + "-" * 30 + " App Starting " + "-" * 30)
  space_host_startup = os.getenv("SPACE_HOST")
  space_id_startup = os.getenv("SPACE_ID")
  if space_host_startup:
    print(f"✅ SPACE_HOST found: {space_host_startup}")
    print(f"   Runtime URL: https://{space_host_startup}.hf.space")
  else:
    print("ℹ️  SPACE_HOST environment variable not found (running locally?).")

  if space_id_startup:
    print(f"✅ SPACE_ID found: {space_id_startup}")
    print(f"   Repo URL: https://huggingface.co/spaces/{space_id_startup}")
    print(
        "   Repo Tree URL:"
        f" https://huggingface.co/spaces/{space_id_startup}/tree/main"
    )
  else:
    print("ℹ️  SPACE_ID not found, using fallback repo URL.")

  print("-" * (60 + len(" App Starting ")) + "\n")

  if "--cli" in sys.argv:
    print("Running in CLI mode directly...")
    status, df = run_and_submit_all(profile=None)
    print("\n" + "=" * 50)
    print(status)
  else:
    print("Launching Gradio Interface for Basic Agent Evaluation...")
    demo.launch(debug=True, share=False)
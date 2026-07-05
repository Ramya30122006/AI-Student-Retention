from transformers import pipeline

class AcademicChatbot:
    def __init__(self, model_name="distilbert-base-uncased-distilled-squad"):
        self.qa_pipeline = pipeline("question-answering", model=model_name)

    def get_academic_guidance(self, question, context):
        """
        Provides academic guidance by answering questions based on the given context.

        Args:
            question (str): The question asked by the student.
            context (str): The academic content or knowledge base to draw answers from.

        Returns:
            dict: A dictionary containing the answer, score, start, and end of the answer.
        """
        try:
            result = self.qa_pipeline(question=question, context=context)
            return result
        except Exception as e:
            return {"answer": f"Error: Unable to provide guidance. {e}", "score": 0.0, "start": 0, "end": 0}

# Example Usage (for demonstration, in a real app this would be part of an API endpoint)
if __name__ == "__main__":
    chatbot = AcademicChatbot()
    sample_context = (
        "Photosynthesis is a process used by plants and other organisms to convert light energy into chemical energy "
        "that can later be released to fuel the organism's activities (energy transformation). "
        "This chemical energy is stored in carbohydrate molecules, such as sugars, which are synthesized from carbon dioxide and water."
    )
    sample_question = "What is photosynthesis?"
    response = chatbot.get_academic_guidance(sample_question, sample_context)
    print(f"Question: {sample_question}")
    print(f"Answer: {response['answer']}")
    print(f"Score: {response['score']}")

    sample_question_2 = "What do plants need for photosynthesis?"
    response_2 = chatbot.get_academic_guidance(sample_question_2, sample_context)
    print(f"\nQuestion: {sample_question_2}")
    print(f"Answer: {response_2['answer']}")

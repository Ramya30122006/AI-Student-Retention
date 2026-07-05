import shap
import numpy as np

def calculate_shap_values(model, preprocessor, student_data):
    """
    Calculates SHAP values for a given student's data using the provided model.

    Args:
        model: The trained AI model.
        preprocessor: The data preprocessor used for the model.
        student_data: A single student's data as a dictionary.

    Returns:
        A dictionary containing feature names and their corresponding SHAP values.
    """
    # Preprocess the student data
    processed_data = preprocessor.transform(student_data)

    # Create a SHAP explainer
    explainer = shap.Explainer(model, processed_data)

    # Calculate SHAP values
    shap_values = explainer(processed_data)

    # Assuming feature names are available from the preprocessor or model
    feature_names = preprocessor.get_feature_names_out() # Or however you get feature names

    return dict(zip(feature_names, shap_values.values[0]))

def create_shap_visualization_data(shap_values_dict):
    """
    Converts SHAP values into a format suitable for visualization on the frontend.

    Args:
        shap_values_dict: A dictionary of feature names and their SHAP values.

    Returns:
        A list of dictionaries, each with 'feature' and 'shap_value' keys,
        sorted by the absolute SHAP value in descending order.
    """
    visualization_data = []
    for feature, shap_value in shap_values_dict.items():
        visualization_data.append({
            "feature": feature,
            "shap_value": shap_value
        })
    # Sort by absolute SHAP value for better visualization
    visualization_data.sort(key=lambda x: abs(x["shap_value"]), reverse=True)
    return visualization_data

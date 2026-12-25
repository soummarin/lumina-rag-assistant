# Model Evaluation Techniques

Building a machine learning model is only part of the challenge; evaluating how well that model performs on unseen data is equally important to avoid overfitting or deploying inaccurate systems.

## Training and Testing Splits
The most fundamental evaluation technique is splitting the available dataset into a training set and a testing set (often an 80/20 split). The model is trained exclusively on the training set, and its performance is measured on the testing set.

## Cross-Validation
To get a more robust estimate of model performance, K-Fold Cross-Validation is used. The data is divided into $K$ equal subsets (folds). The model is trained on $K-1$ folds and tested on the remaining fold. This process is repeated $K$ times, and the results are averaged.

## Metrics for Classification
- **Accuracy:** The ratio of correctly predicted observations to total observations.
- **Precision:** The ratio of correctly predicted positive observations to the total predicted positive observations. Answers "Of all positive predictions, how many were actually positive?"
- **Recall (Sensitivity):** The ratio of correctly predicted positive observations to all actual positives. Answers "Of all actual positives, how many did we identify?"
- **F1 Score:** The harmonic mean of Precision and Recall.

## Metrics for Regression
- **Mean Absolute Error (MAE):** The average absolute difference between predicted and actual values.
- **Mean Squared Error (MSE):** The average squared difference between predictions and actual values. Heavily penalizes large errors.
- **R-squared ($R^2$):** Represents the proportion of variance in the dependent variable explained by the model.

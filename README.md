# **Data Collection Tests**
      This repository contains multiple small projects used for testing machine learning models, pose‑estimation tools, and JSON data collection.

## **Requirements**
- A browser (Chrome recommended)
- A local server (e.g., VS Code Live Server)
- p5.js
- ml5.js
- TensorFlow.js

## **How to Run**
1. Open the project folder you want to test on vs  
2. Make sure the folder contains:
   - `index.html`
   - `sketch.js`
   - Any JSON or data files needed for that test.
3. Start a local server (Live Server or similar).
4. Open the project in your browser.
5. The sketch will load ml5.js models (e.g., PoseNet) automatically.

## **Libraries Used**
- **p5.js** — creative coding library for drawing and animation  
- **ml5.js** — simple machine learning library built on TensorFlow.js  
- **TensorFlow.js** — low‑level ML library running in the browser  
→ → → ## **PoseNet Notes**
    - Detects 17 human body keypoints  
      - Works with single or multiple people  
    - Good for learning and prototyping  
      - Can be unstable with multiple people  

## **JSON Data**
Some tests save or load JSON files for:
- Pose data  
- Logging results  
- Analysing outputs  

JSON formats were adapted from earlier classwork from Itri.

## **Project Structure**
Each folder in this repo is a separate test:
- Pose estimation tests  
- Ambiguity tests  
- JSON logging tests  
- Feature extraction tests  
- Serialisation tests  

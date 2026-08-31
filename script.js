const fileInput = document.getElementById('file-input');
const uploadBox = document.getElementById('upload-box');
const previewBox = document.getElementById('preview-box');
const previewImg = document.getElementById('preview-img');
const analyzeBtn = document.getElementById('analyze-btn');
const resultBox = document.getElementById('result-box');
const diseaseTitle = document.getElementById('disease-title');
const confidenceBadge = document.getElementById('confidence-badge');
const gradcamImg = document.getElementById('gradcam-img');

let selectedFile = null;

const API_BASE_URL = "https://skin-lesion-backend-4.onrender.com"; 

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        selectedFile = e.target.files[0];
        previewImg.src = URL.createObjectURL(selectedFile);
        
        uploadBox.style.display = 'none';
        previewBox.style.display = 'block';
        resultBox.style.display = 'none';
    }
});

analyzeBtn.addEventListener('click', async () => {
    if (!selectedFile) return;

    analyzeBtn.innerText = "⚙️ Processing Neural Layers...";
    analyzeBtn.disabled = true;

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
        const predictResponse = await fetch(`${API_BASE_URL}/predict`, {
            method: "POST",
            body: formData
        });

        if (!predictResponse.ok) {
            throw new Error(`Prediction API error: ${predictResponse.status}`);
        }

        const data = await predictResponse.json();

        // 🚀 নতুন 4-Class লজিক: API থেকে সরাসরি নাম আসবে (যেমন: Chickenpox, Healthy)
        diseaseTitle.innerText = data.predicted_class;
        confidenceBadge.innerText = `Confidence: ${data.confidence}%`;

        const maskResponse = await fetch(`${API_BASE_URL}/predict-mask`, {
            method: "POST",
            body: formData
        });

        if (!maskResponse.ok) {
            throw new Error(`Mask API error: ${maskResponse.status}`);
        }

        const imageBlob = await maskResponse.blob();
        gradcamImg.src = URL.createObjectURL(imageBlob);

        resultBox.style.display = 'block';

    } catch (error) {
        alert("⚠️ সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না। Render সার্ভার লাইভ আছে কিনা চেক করুন।");
        console.error(error);
    }

    analyzeBtn.innerText = "🔍 Run AI Analysis";
    analyzeBtn.disabled = false;
});
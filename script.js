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

// ছবি সিলেক্ট করার পর প্রিভিউ দেখানো
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        selectedFile = e.target.files[0];
        previewImg.src = URL.createObjectURL(selectedFile);
        
        uploadBox.style.display = 'none';
        previewBox.style.display = 'block';
        resultBox.style.display = 'none';
    }
});

// Analyze বাটনে ক্লিক করলে API তে পাঠানো
analyzeBtn.addEventListener('click', async () => {
    if (!selectedFile) return;

    // লোডিং স্টেট চালু করা
    analyzeBtn.innerText = "⚙️ Processing Neural Layers...";
    analyzeBtn.disabled = true;

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
        // 🚀 আমাদের ক্লাউডফ্লেয়ার লাইভ লিংক এবং /predict এন্ডপয়েন্ট
        const response = await fetch("https://sunny-sticks-journalism-fed.trycloudflare.com/predict", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        // রেজাল্ট দেখানো
        diseaseTitle.innerText = data.prediction;
        confidenceBadge.innerText = `Confidence: ${data.confidence}`;
        gradcamImg.src = `data:image/jpeg;base64,${data.gradcam_image}`;

        resultBox.style.display = 'block';
    } catch (error) {
        alert("⚠️ সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না। Google Colab রানিং আছে কিনা চেক করুন।");
        console.error(error);
    }

    // লোডিং স্টেট বন্ধ করা
    analyzeBtn.innerText = "🔍 Run AI Analysis";
    analyzeBtn.disabled = false;
});
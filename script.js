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

// আপনার রেন্ডারের লাইভ লিংকটি এখানে বসান (শেষে কোনো স্ল্যাশ '/' দিবেন না)
const API_BASE_URL = "https://skin-lesion-backend-4.onrender.com"; 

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
        // ১. ক্লাসিফিকেশন রেজাল্ট পাওয়ার জন্য কল
        const predictResponse = await fetch(`${API_BASE_URL}/predict`, {
            method: "POST",
            body: formData
        });

        if (!predictResponse.ok) {
            throw new Error(`Prediction API error: ${predictResponse.status}`);
        }

        const data = await predictResponse.json();

        // 0 মানে Normal, 1 মানে Skin Lesion (আপনার মডেল অনুযায়ী টেক্সট সেট করা হলো)
        const predictionText = data.predicted_class === 1 ? "Skin Lesion Detected" : "Normal/Benign";
        
        diseaseTitle.innerText = predictionText;
        confidenceBadge.innerText = `Confidence: ${data.confidence}%`;

        // ২. সেগমেন্টেশন মাস্ক (ছবি) পাওয়ার জন্য কল
        const maskResponse = await fetch(`${API_BASE_URL}/predict-mask`, {
            method: "POST",
            body: formData
        });

        if (!maskResponse.ok) {
            throw new Error(`Mask API error: ${maskResponse.status}`);
        }

        // বাইনারি ইমেজ ডেটা (Blob) হিসেবে পড়া
        const imageBlob = await maskResponse.blob();
        gradcamImg.src = URL.createObjectURL(imageBlob);

        // সবকিছু ঠিক থাকলে রেজাল্ট বক্স দেখানো
        resultBox.style.display = 'block';

    } catch (error) {
        alert("⚠️ সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না। Render সার্ভার লাইভ আছে কিনা চেক করুন।");
        console.error(error);
    }

    // লোডিং স্টেট বন্ধ করা
    analyzeBtn.innerText = "🔍 Run AI Analysis";
    analyzeBtn.disabled = false;
});
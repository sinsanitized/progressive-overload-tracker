// API URL
const API_URL = "https://ai-text-to-image-generator-flux-free-api.p.rapidapi.com/aaaaaaaaaaaaaaaaaiimagegenerator/fluximagegenerate/generateimage.php";

// API KEY
const API_KEY = "cf6b375dc5msheb5747662dc816bp161b78jsnebe73c641816";

document.getElementById("generateBtn").addEventListener("click", async () => {
    const prompt = document.getElementById("prompt").value.trim();
    const resultDiv = document.getElementById("result");

    if (!prompt) {
        resultDiv.textContent = "Please enter text";
        return;
    }

    resultDiv.textContent = "Generating image...";

    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "x-rapidapi-host": "ai-text-to-image-generator-flux-free-api.p.rapidapi.com",
                "x-rapidapi-key": API_KEY
            },
            body: new URLSearchParams({
                prompt: prompt
            })
        });

        if (!res.ok) {
            resultDiv.textContent = "API request failed";
            return;
        }

        const blob = await res.blob();

        const imageUrl = URL.createObjectURL(blob);
            resultDiv.innerHTML = `<img src="${imageUrl}" width="250" />`;
        

    } catch (err) {
        console.error(err);
        resultDiv.textContent = "Error generating image";
    }
});

// API URL
const API_URL = "https://ai-text-to-image-generator-flux-free-api.p.rapidapi.com/aaaaaaaaaaaaaaaaaiimagegenerator/fluximagegenerate/generateimage.php";

// API KEY
const API_KEY = "b540550b5bmshbd8d2bbff4d40fcp18668cjsn8240955dc398";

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
                prompt: prompt,
    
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

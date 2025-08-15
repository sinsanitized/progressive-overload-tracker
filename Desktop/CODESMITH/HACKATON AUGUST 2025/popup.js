// API URL
const API_URL = "https://ai-text-to-image-generator-flux-free-api.p.rapidapi.com/aaaaaaaaaaaaaaaaaiimagegenerator/fluximagegenerate/generateimage.php";

// API KEY
const API_KEY = "b540550b5bmshbd8d2bbff4d40fcp18668cjsn8240955dc398";

let imageUrl = null; // store image blob URL for saving later

document.getElementById("generateBtn").addEventListener("click", async () => {
    const prompt = document.getElementById("prompt").value.trim();
    const resultDiv = document.getElementById("result");
    const spinner = document.getElementById("spinner");
    const saveBtn = document.getElementById("saveBtn");

    if (!prompt) {
        resultDiv.textContent = "Please enter text";
        return;
    }

    resultDiv.textContent = "Generating image...";
    saveBtn.style.display = "none";
    spinner.style.display = "block";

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
        imageUrl = URL.createObjectURL(blob); // store as variable

        resultDiv.innerHTML = `<img src="${imageUrl}" width="250" class="fade-in" />`;
        saveBtn.style.display = "block"; // show save button
    } catch (err) {
        console.error(err);
        resultDiv.textContent = "Error generating image";
    } finally {
        spinner.style.display = "none"; // hide spinner after result
    }
});

// Save button click
document.getElementById("saveBtn").addEventListener("click", () => {
    if (imageUrl) {
        const a = document.createElement("a");
        a.href = imageUrl;
        a.download = "ai-image.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
    }
});

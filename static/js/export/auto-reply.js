/**
 * WHAT NEXT - FLYER & RETREAT STUDIO (v2)
 * Instagram Automation Text Compiler (static/js/export/auto-reply.js)
 * 
 * Compiles dynamic social media captions, DM auto-replies, and keyword triggers
 * based on active selected checklist events.
 * No HTML tags allowed here.
 */

function generateInstagramAutoReplyText() {
  const selected = APP_DATA.selectedItems;
  if (!selected || selected.length === 0) {
    return "Please select events on the checklist first to generate the Instagram automation copy.";
  }

  const mode = CONFIG.modes.active;
  const select = document.getElementById("citySelect");
  const cityName = (select && select.options && select.selectedIndex >= 0 && select.options[select.selectedIndex]) 
    ? select.options[select.selectedIndex].text 
    : "BANGALORE";
  
  let copy = `🔥 EXPERIENCE IN ${cityName.toUpperCase()} YOU DON'T WANNA MISS! 🔥\n\n`;
  if (mode === "retreat") {
    copy = `🌿 WELLNESS RETREATS IN & AROUND INDIA 🌿\n\n`;
  }

  copy += `Here is the upcoming schedule. Automated direct-link triggers have been configured for each event: 👇\n\n`;

  const triggersList = [];

  selected.forEach((item, index) => {
    const nameKey = (mode === "retreat") ? "type of retreat" : "workshop name";
    const title = item[nameKey] || "Untitled Event";
    const date = item.date || "N/A";
    const location = item.location || "N/A";

    const words = title.split(" ");
    const triggerKeyword = (words[0].length > 3 ? words[0] : (words[1] || words[0])).toUpperCase().replace(/[^A-Z0-9]/g, "");
    
    triggersList.push({ title, keyword: triggerKeyword, link: item["booking link"] || "DM us" });

    copy += `${index + 1}️⃣  ${title.toUpperCase()}\n`;
    copy += `📅  Date: ${date}\n`;
    copy += `📍  Venue: ${location}\n`;
    copy += `💬  To get the direct booking link instantly, **comment "${triggerKeyword}"** on this post!\n\n`;
  });

  copy += `───────────────────────\n`;
  copy += `✨ ManyChat / Instagram DM Setup Cheat-Sheet:\n`;
  triggersList.forEach(trigger => {
    copy += `• Trigger Word: [ ${trigger.keyword} ] ➡️ Send Link: ${trigger.link}\n`;
  });
  
  return copy;
}

function copyInstagramAutoReplyToClipboard() {
  const text = generateInstagramAutoReplyText();
  
  navigator.clipboard.writeText(text)
    .then(() => {
      alert("Instagram caption & DM automation cheat-sheet copied to clipboard.");
    })
    .catch(err => {
      console.error("Failed to copy text: ", err);
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      alert("Instagram copy copied to clipboard!");
    });
}

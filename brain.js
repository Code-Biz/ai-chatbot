
import faqs from './data/faqs.js'

/** @param {string} message */
export function getReply(message) {
    const text = message.toLowerCase();
    for (const faq of faqs) {
        for (const keyword of faq.keywords) {
            if (text.includes(keyword)) {
                return faq.answer;
            }
        }
    }

    return null;
}





// console.log(getReply("Do you have PARKING?"));
// console.log(getReply("where is your branch"));
// console.log(getReply("Do you have a gym?"));
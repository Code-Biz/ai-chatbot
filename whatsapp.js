//Sending Reply to meta to reply to client message
export async function sendReply(to,text) {
    // console.log(text);
   

    const url =`https://graph.facebook.com/v25.0/${process.env.PHONE_NUMBER_ID}/messages`;
    const message=
          {
            messaging_product: "whatsapp",
            to: to,
            type: "text",
            text: {
                body: text,
            },
          }

    const response = await fetch(url,{
        method:'POST',
        headers: {'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`, 
                'Content-Type': 'application/json'},
        body: JSON.stringify(message)
        });

        const data = await response.json();
        console.log("Client replied via meta: ", data);

        return data;
    
}
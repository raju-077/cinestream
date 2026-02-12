document.getElementById("login-form").addEventListener("submit",async (event)=>{
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const errmsg = document.getElementById("err-msg");
    if(errmsg) errmsg.textContent = "";
    if(!email || !password){
        errmsg.textContent = "please fill in all fields";
        return;
    }
    try{
        const res = await fetch("/login",{
            method : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body :  JSON.stringify({email,password}),
            credentials : "include"
        });
        const result = await res.json();
        if(res.ok){
           alert(result.message);
           setTimeout(() => {
            window.location.href = "/movies.html";
           },1000);
        }else{
           errmsg.textContent = result.message;
           return;
        }
    }catch(err){
        alert("internal error");
    }
}); 
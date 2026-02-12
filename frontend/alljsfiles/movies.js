
async function loadprofile(){
    try{
        const res = await fetch("/profile",{credentials : "include"});
        if(res.status===401){
            try{
              const data = await fetch("/refresh",{
                method : "post",
                credentials : "include"
               });
               const ans = await data.json();
               if(data.ok){
                  return loadprofile();
               }
                alert("Session expired. Please login again.");
                window.location.href = "/login.html";
                return null;

            }catch(err){
                return location.href = "/login.html";
            }
            
            
        }
        if (res.status === 403) {
            alert("Invalid session. Please login again.");
            window.location.href = "/login.html";
            return null;
        }
        if (!res.ok) {
            throw new Error("Failed to load profile");
        }
         const result = await res.json();
        //later we write remaing code to put 

        if(res.ok){
           document.getElementById("answer").textContent = result.email;
        }
        return;
    }catch(err){
        alert("Failed to load profile. Please try again.");
        return location.href="/sign.html";
    }
}
document.getElementById("logout").addEventListener("click",async (event)=>{
   try {
    const response = await fetch("/logout", {
      method: "POST",
      credentials: "include"
    });
    const data = await response.json();
    console.log(data);
    if (response.ok) {
      // redirect after logout
      alert(data.message)
      loadprofile();
      return window.location.href = "/login.html";
    } else {
      alert(data.message || "Logout failed");
    }
  } catch (err) {
    console.error("Logout error:", err);
    alert("Network error. Please try again.");
  }
});
loadprofile();
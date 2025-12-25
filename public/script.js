

function updatedatetime(){
    const now=new Date();
    document.getElementById('datetime').textContent=now.toLocaleString();
}
setInterval(updatedatetime,1000);
updatedatetime();

function togglemenu(){
    const menus=document.getElementById("menus");
    menus.classList.toggle('active')
}

function register(){
    const name=document.getElementById('name').value;
    const fathername=document.getElementById('fathername').value;
    const dob=document.getElementById('dob').value;
    const phonenumber=document.getElementById('phonenumber').value;
    const occupation=document.getElementById('occupation').value;
    const aadhar=document.getElementById('customeraadhar').value;
    const address=document.getElementById('address').value;
    console.log(name,fathername,dob,phonenumber,occupation,address);
    // if(!name||!fathername||!dob||!phonenumber||!occupation||!address){
    //     alert("all fields need to be filled")
    // }
    // else 
    if(name.length<=0||name.match(" ")){
        alert("Please enter value in Name field")
    }
    else if(fathername.length<=0||fathername.match(" ")){
        alert("Please enter value in Father Name field")
    }
    else if(dob.length<=0||dob.match(" ")){
        alert("Please enter value in Date Of Birth field")
    }
    else if(phonenumber.length<=0||phonenumber.match(" ")){
        alert("Please enter value in Phone No. field")
    }
    else if(occupation.length<=0||occupation.match(" ")){
        alert("please enter value in Occupation field")
    }
    else if(aadhar.length<=0||aadhar.match(" ")){
        alert("please enter value in aadhar field")
    }
    else if(address.length<=0 ||address.match(" ")){
        alert("Please enter value in address field")
    }
    else{
        alert("Customer added successfully")
    }
    
   

    fetch("http://localhost:3000/addcustomer",{
        method:"post",
        headers:{
            "content-Type":'application/json'
        },
        body:JSON.stringify({name,fathername,dob,phonenumber,occupation,address})
    })
    .then(response=>response.json())
    .then(data=>{alert(data.message);})
    .then(data=>{alert(data.error);})
    .catch(error=>console.error("Error:",error))   

}


function cpvalidation(){
    let a=document.getElementById("cpproductId").value;
    let b=document.getElementById("cploanamount").value;
    let c=document.getElementById("cpamountpaid").value;
    let d=document.getElementById("cpstatus").value;
    let e=document.getElementById("cpname").value;
    // console.log(a)
    // console.log(b)
    // console.log(c)
    // console.log(d)
    // console.log(e)
    if(a.length<=0||a.match(" ")){
        alert("Enter value at product id field")
    }else if(b.length<=0||b.match(" ")){
        alert("Enter value at loan amount field")
    }else
    if(c.length<=0||c.match(" ")){
        alert("Enter value at amount paid field")
    }else
    if(d.length<=0||d.match(" ")){
        alert("Set the status")
    }else
    if(e.length<=0||e.match(" ")){
        alert("Enter value at name field")
    }
    else{
        alert("Pawn closed successfully 👍")
    }
}
function log(){
    let a=document.getElementById("userid").value;
    let b=document.getElementById("password").value;
    if(a.length<=0||a.match(" ")){
        alert("Enter value at username field")
    }else if(b.length<=0||b.match(" ")){
        alert("Enter value at password field")
    } else{
       
    }
}

function sub(){
    let a=document.getElementById("filterdate").value;
    let b=document.getElementById("filtermonth").value;
    let c=document.getElementById("filteryear").value;
    if(a.length<=0||a.match(" ")&&b.length<=0||b.match(" ")&&c.length<=0||c.match(" ")){
        alert("Due to empty fields filter cannot be applied")
    }
    
}

function recordvalidation(){
    let a=document.getElementById("customerId").value;
    let b=document.getElementById("productName").value;
    let c=document.getElementById("productType").value;
    let d=document.getElementById("productWeight").value;
    let e=document.getElementById("estimatedAmount").value;
    let f=document.getElementById("loanAmount").value;
    let g=document.getElementById("intrestRate").value;
    let h=document.getElementById("dueDate").value;
    let i=document.getElementById("productPhoto").value;

    if(a.length<=0||a.match(" ")){
        alert("enter customer name")
    }
    let ff=parseFloat(f).toFixed(2);
    let ee=parseFloat(e).toFixed(2);
    if(ff>ee){
        alert("loanamount is greater than esimated amount");
        return 0;
    }
    else{

    }
}



document.addEventListener("input", () => {
    let rate = parseFloat(document.getElementById("rate").value) || 0;
    let weight = parseFloat(document.getElementById("productnetWeight").value) || 0;
    let matha=rate*weight;
    let est=parseFloat(matha.toFixed(2));
    document.getElementById("estimatedAmount").value =est ;
});


document.getElementById("productType").addEventListener("change",function()
{
    const type = this.value;
    const extras = document.getElementById("extrafileds");

    if(type==="gold")
    {
        extras.innerHTML=
         `<div class="fields">
                    <label for="productpurity">Product purity</label>
                    <select style="min-height:40px; padding:5px;" name="productpurity" id="productpurity" required>
                        <option value="">select product type</option>
                        <option value="24">24k</option>
                        <option value="22">22k</option>
                        <option value="18">18k</option>
                        <option value="14">14k</option>
                        <option value="10">10k</option>
                    </select>
                </div>  `;
        document.getElementById("productpurity").addEventListener("change", function() 
        {
            const extra = document.getElementById("extrafiled");
            var purity=document.getElementById("productpurity").value;
            console.log(purity);

            if (purity === "null") {
                extra.innerHTML = "<p>Please select a product purity</p>";
            }
            else if (purity==="24") {
                fetch("http://localhost:3000/cgsrate")
                .then(res=>res.json())
                .then(data=>{
                    let gval=data.gold[0].rate;
                    extra.innerHTML = `
                    <div class="fields">
                        <label>Current rate:</label>
                        <input type="number" id="rate" name="cgrate" value="${gval}" placeholder="Enter gold rate" required>
                    </div>`;
                })
            } 
            else if (purity==="22") {
                fetch("http://localhost:3000/cgsrate")
                .then(res=>res.json())
                .then(data=>{
                    let gval=data.gold[0].rate;
                    let p=(22/24)*gval;
                    let ttv=parseFloat(p.toFixed(2));
                    extra.innerHTML = `
                    <div class="fields">
                        <label>Current rate:</label>
                        <input type="number" id="rate" name="cgrate" value="${ttv}" placeholder="Enter gold rate" required>
                    </div>`;
                })
            } 

            else if (purity==="18") {
                fetch("http://localhost:3000/cgsrate")
                .then(res=>res.json())
                .then(data=>{
                    let gval=data.gold[0].rate;
                    let p=(18/24)*gval;
                    let ttv=parseFloat(p.toFixed(2));
                    extra.innerHTML = `
                    <div class="fields">
                        <label>Current rate:</label>
                        <input type="number" id="rate" name="cgrate" value="${ttv}" placeholder="Enter gold rate" required>
                    </div>`;
                })
            } 

            else if (purity==="14") {
                fetch("http://localhost:3000/cgsrate")
                .then(res=>res.json())
                .then(data=>{
                    let gval=data.gold[0].rate;
                    let p=(14/24)*gval;
                    let ttv=parseFloat(p.toFixed(2));
                    extra.innerHTML = `
                    <div class="fields">
                        <label>Current rate:</label>
                        <input type="number" id="rate" name="cgrate" value="${ttv}" placeholder="Enter gold rate" required>
                    </div>`;
                })
            } 
            else if (purity==="10") {
                fetch("http://localhost:3000/cgsrate")
                .then(res=>res.json())
                .then(data=>{
                    let gval=data.gold[0].rate;
                    let p=(10/24)*gval;
                    let ttv=parseFloat(p.toFixed(2));
                    extra.innerHTML = `
                    <div class="fields">
                        <label>Current rate:</label>
                        <input type="number" id="rate" name="cgrate" value="${ttv}" placeholder="Enter gold rate" required>
                    </div>`;
                })
            } 
    });
}
else if (type === "silver") {
        extras.innerHTML = `
        <div class="fields">
            <label for="productpurity">Product purity</label>
            <select style="min-height:40px; padding:5px;" name="productpurity" id="productpurity" required>
                <option value="">select product type</option>
                <option value="999">99.9%</option>
                <option value="925">91.6%</option>
                <option value="900">75%</option>
            </select>
        </div> `;
     document.getElementById("productpurity").addEventListener("change", function() 
        {
            const extra = document.getElementById("extrafiled");
            var purity=document.getElementById("productpurity").value;

            if (purity === "null") {
                extra.innerHTML = "<p>Please select a product purity</p>";
            }
            else if (purity==="999") {
                fetch("http://localhost:3000/cgsrate")
                .then(res=>res.json())
                .then(data=>{
                    let sval=data.silver[0].rate;
                    extra.innerHTML = `
                    <div class="fields">
                        <label>Current rate:</label>
                        <input type="number" id="rate" name="cgrate" value="${sval}" placeholder="Enter gold rate" required>
                    </div>`;
                })
            } 
            else if (purity==="925") {
                fetch("http://localhost:3000/cgsrate")
                .then(res=>res.json())
                .then(data=>{
                    let sval=data.silver[0].rate;
                    let p=(925/999)*sval;
                    let ttvs=parseFloat(p.toFixed(2));
                    extra.innerHTML = `
                    <div class="fields">
                        <label>Current rate:</label>
                        <input type="number" id="rate" name="cgrate" value="${ttvs}" placeholder="Enter gold rate" required>
                    </div>`;
                })
            } 

            else if (purity==="900") {
                fetch("http://localhost:3000/cgsrate")
                .then(res=>res.json())
                .then(data=>{
                    let sval=data.silver[0].rate;
                    let p=(900/999)*sval;
                    let ttvs=parseFloat(p.toFixed(2));
                    extra.innerHTML = `
                    <div class="fields">
                        <label>Current rate:</label>
                        <input type="number" id="rate" name="cgrate" value="${ttvs}" placeholder="Enter gold rate" required>
                    </div>`;
                })
            } 
    });
  } 

  
  else if (type === "diamond") {
    extras.innerHTML = `
    <div class="fields">
        <label>Current rate:</label>
        <input type="number" id="drate" name="cdrate" placeholder="Enter diamond rate" required>
    </div>`;
    const extra = document.getElementById("extrafiled");
        extra.innerHTML = `
            <div class="fields">
                <label>Current rate:</label>
                    <input type="number" id="rate" name="cgrate" value="" placeholder="Enter gold rate" required>
                </div>`; 
  } 
//   else {
//     extra.innerHTML =`
//         <div class="fields">
//             <label>Current rate:</label>
//             <input type="number" id="drate" name="cdrate" placeholder="Enter diamond rate" required>
//       </div>` ;
//   }    

});



// let ea=document.getElementById('extrafiledse');
// let eb=document.getElementById('productType').value;
// console.log("it is eb"+eb)

// if(eb==="gold"){
//     ea.innerHTML=`<div class="fields">
//                     <label for="productpurity">Product purity</label>
//                     <select style="min-height:40px; padding:5px;" name="productpurity" id="productpurity" required>
//                         <option value="">select product type</option>
//                         <option value="24">24k</option>
//                         <option value="22">22k</option>
//                         <option value="18">18k</option>
//                         <option value="14">14k</option>
//                         <option value="10">10k</option>
//                     </select>
//                 </div>  `
// }
// else if(eb==='silver'){
//     ea.innerHTML=`<div class="fields">
//             <label for="productpurity">Product purity</label>
//             <select style="min-height:40px; padding:5px;" name="productpurity" id="productpurity" required>
//                 <option value="">select product type</option>
//                 <option value="999">99.9%</option>
//                 <option value="925">91.6%</option>
//                 <option value="900">75%</option>
//             </select>
//         </div> `
// }


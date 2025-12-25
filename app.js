const express=require('express')
const bodyparser=require('body-parser')
const multer = require('multer');
const path = require('path');
const mysql = require('mysql2');
const fs = require('fs');
const session=require('express-session');
const expresslayout=require('express-ejs-layouts');
const { error } = require('console');
const fetch=require('node-fetch');
const { loadEnvFile } = require('process');
const { name } = require('ejs');
const app=express();

app.use(bodyparser.urlencoded({extended:true}))
app.set("view engine","ejs")
app.use(express.json())
app.use(express.static('public'))
app.use(session({
    secret:"mysecretkey",
    resave:false,
    saveUninitialized:true,
    cookie:{secure:false}
}))
app.use((req,res,next)=>{
    res.set('cache-Control','no-store,no-cache,must-revalidate,private')
    next();
})

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'testdb'
});
db.connect();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });



app.get("/",(req,res)=>{
    res.render("index",{message:null})
})



app.get("/login",(req,res)=>{
    res.render("login")
})

app.post("/login",(req,res)=>{
    const{aname,apassword}=req.body
    db.query(`select*from admins where Name=? and password=?`,[aname,apassword],(err,results)=>{
        if(results.length>0){
            req.session.name=results[0];
            res.redirect('/dashboard')

        }
        else{
            res.render("index",{message:'"invalid username and password"'})
        }
    })
})


app.get("/adminregi",(req,res)=>{
    res.render("adminregi")
})


app.post("/areg",(req,res)=>{
    const{Name,password}=req.body;
    db.query("insert into admins (Name,password) values(?,?)",[Name,password],(err)=>{
        if(err)throw err;
        res.redirect("/")
    })
})







// app.get("/dashboard",(req,res)=>{
//     if(req.session.name){
//     const a="open"
//     const days = new Date();
//     const months = days.getDate();
//     const ccc = months;
//     db.query('select(select count(*) from customers) as total,(select count(*) from producttable where product_status="closed")as cls,(select count(*) from producttable where product_status="auctioned")as auc,(select count(*) from producttable where product_status=?)as ap,(select sum(loan_amount)from producttable where product_status="open" )as la',[a],(err,results)=>{
//         if(err)return res.status(500).json({error:err.message})
//         db.query('select * from producttable where product_status="open" and day(product_opened_date)=?',[ccc],(err2,results2)=>{
//             if(err2) return res.status(500).json({error:err.message})

//             res.render("dashboard",{total:results[0],to:results2,name:req.session.name})
//         })
//     })}
//     else{
//         res.render('login')
//     }
// })




app.get("/dashboard", async (req, res) => {

    if (req.session.name) {
        const a = "open";
        const days = new Date();
        const months = days.getDate();
        const ccc = months;
        
        db.query('select(select count(*) from customers) as total,(select count(*) from loan where loan_status="closed")as cls,(select count(*) from loan where loan_status="auctioned")as auc,(select count(*) from loan where loan_status=?)as ap,(select sum(loan_amount)from loan where loan_status="open" )as la', [a], async (err, results) => {
            if (err) return res.status(500).json({error: err.message});
           
            db.query('select * from loan where loan_status="open" and day(loan_opened_at)=?', [ccc], async (err2, results2) => {
                if (err2) return res.status(500).json({error: err2.message});

                db.query(`select * from goldrate ORDER BY date DESC LIMIT 1;`,async(err3,result3)=>{
                    if(err3) return res.status(500).json({error:err3.message});
                    
                    db.query(`select * from silverrate ORDER BY date DESC LIMIT 1;`,async(err4,result4)=>{
                    if(err4) return res.status(500).json({error:err4.message});
                    if(!results2||results2.length==0){
                        return res.render('dashboard',{total:results[0],to:[],grate:result3,srate:result4,name:req.session.name,message:"no due payers today"})
                    }
                    res.render("dashboard", {total: results[0], to: results2, grate:result3, srate:result4,message:null,name: req.session.name});
                     })
                     })
});


            
        });
    } else {
        res.render('login');
    }
});



app.get("/silverrateupdate",(req,res)=>{
    if(req.session.name){
        db.query(`select * from silverrate order by date desc`,(err,result)=>{
            if(err) throw err;
            db.query(`select * from silverrate ORDER BY date DESC LIMIT 1;`,(err2,result2)=>{
                if(err2)throw err2;
                res.render('silverrateupdate',{rate:result2,allrate:result,name:req.session.name})
            })
            
        })
        
        }
        else{
            res.render('login')
        }
})

app.post("/usr",(req,res)=>{
    const {usr}=req.body;
    db.query(`insert into silverrate (rate) values(?)`,[usr],(err)=>{
        if(err)throw err;
        res.send("silver rate updated successfully");
    })
})


app.get("/goldrateupdate",(req,res)=>{
    if(req.session.name){
        db.query(`select * from goldrate order by date desc`,(err,result)=>{
            if(err)throw err;
            db.query(`select * from goldrate ORDER BY date DESC LIMIT 1;`,(err2,result2)=>{
                if(err2)throw err2;
                res.render('goldrateupdate',{rate:result2,allrate:result,name:req.session.name});
                 

            })
        })
        }
        else{
            res.render('login')
        }
})

app.get("/cgsrate",(req,res)=>{
    if(req.session.name){
        db.query(`select * from goldrate ORDER BY date DESC LIMIT 1;`,(err,result)=>{
            if(err)throw err;
            db.query(`select * from silverrate ORDER BY date DESC LIMIT 1;`,(err2,result2)=>{
            if(err2)throw err2;
                res.json({gold:result,silver:result2})
            })
        })
    }
    else{
        res.render('login')
    }
})


app.post("/ugr",(req,res)=>{
    if(req.session.name){
        const{ugr}=req.body;
        db.query(`insert into goldrate(rate) values(?)`,[ugr],(err)=>{
            if(err)throw err;
            res.send("gold rate updated successfully")
        })
    }
    else{
        res.render('login')
    }
})



app.get("/addcustomer",(req,res)=>{  
    if(req.session.name){
        res.render('addcustomer',{name:req.session.name})
        }
        else{
            res.render('login')
        }
})





 
app.get("/editcustomerdetails/:id",(req,res)=>{
    if(req.session.name){
    const cid=req.params.id;
    db.query("select * from customers where customers.id=?",[cid],(err,results)=>{
        if(err){
            res.send("error")
        }
        res.render('editcustomerdetails',{customersdetail:results,name:req.session.name})
    })
    }
    else{
        res.render('login')
    }
    
})





app.post("/add", upload.single('photo'),(req,res)=>{
    if(req.session.name){
    const {name,father_name,date_of_birth,phone_number,occupation,address,aadhar}=req.body;
    const photo_path='/uploads/'+req.file.filename;
    db.query('INSERT INTO customers (name,father_name,date_of_birth,phone_number,occupation,photo_path,address,aadhar) VALUES (?,?,?,?,?,?,?,?)', [name,father_name,date_of_birth,phone_number,occupation,photo_path,address,aadhar], (err) => {
    if (err) throw err;
    res.redirect('totalcustomer');
    })
    }
    else{
        res.render("login")
    }
})



app.post("/edit/:id",upload.single('photo'),(req,res)=>{
    if(req.session.name){
    const{name,father_name,date_of_birth,phone_number,occupation,aadhar,address}=req.body;
    const ecid=req.params.id;
    let sql,data;
    if(req.file){
        const photo="/uploads/"+req.file.filename;
        sql="update customers Set name=?,father_name=?,date_of_birth=?,phone_number=?,occupation=?,photo_path=?,aadhar=?,address=? where id=?";
        data=[name,father_name,date_of_birth,phone_number,occupation,photo,aadhar,address,ecid]
    }else{
        sql="update customers Set name=?,father_name=?,date_of_birth=?,phone_number=?,occupation=?,aadhar=?,address=? where id=?";
        data=[name,father_name,date_of_birth,phone_number,occupation,aadhar,address,ecid]
    }
    db.query(sql,data,(err,results)=>{
        if(err)throw err;
        res.redirect("/customerdetails/"+ecid)
    })
    }
    else{
        res.render('login')
    }

})



app.get("/totalpawn",(req,res)=>{
  
    if(req.session.name){
    db.query(`select *,(select count(*) from producttable where product_status='open')as ap,(select count(*) from producttable where product_type='gold' and product_status='open')as gold,(select count(*) from producttable where product_type='silver' and product_status='open')as silver,(select count(*) from producttable where product_type='diamond' and product_status='open')as diamond from loan where loan_status='open'`,(err,results)=>{
        if(err){
            res.send('error')
        }
        if(!results||results.length===0){
            res.render('totalpawn',{message:"null",op:null,opens:[],name:req.session.name})
        }
        res.render('totalpawn',{opens:results,op:results[0],message:null,name:req.session.name})
    })}
    else{
        res.render("login")
    }
    
})



app.get('/tclosedpawn',(req,res)=>{
    if(req.session.name){
    db.query(`select *,(select count(*) from producttable where product_status='closed') as ap,(select count(*) from producttable where product_type='gold' and product_status='closed')as gold,(select count(*)from producttable where product_type='silver' and product_status='closed')as silver,(select count(*) from producttable where product_type='diamond' and product_status='closed')as diamond from producttable where product_status='closed'`,(err,results)=>{
        if(err){
            res.send('error')
        }
        if(!results||results.length===0){
            res.render('tclosedpawn',{message:"null",closed:[],cls:null,name:req.session.name})
        }
        res.render('tclosedpawn',{closed:results,cls:results[0],message:null,name:req.session.name})
    })
    }
    else{
        res.render('login')
    }
})



app.get('/tauctionedpawn',(req,res)=>{
    if(req.session.name){
    db.query(`select *,(select count(*) from producttable where product_status='auctioned') as ap,(select count(*) from producttable where product_type='gold' and product_status='auctioned')as gold,(select count(*)from producttable where product_type='silver' and product_status='auctioned')as silver,(select count(*) from producttable where product_type='diamond' and product_status='auctioned')as diamond from producttable where product_status='auctioned'`,(err,results)=>{
        if(err){
            res.send('error')
        }
        if(!results||results.length===0){
            res.render('tauctionedpawn',{message:"null",closed:[],cls:null,name:req.session.name})
        }
        res.render('tauctionedpawn',{closed:results,cls:results[0],message:null,name:req.session.name})
    })
    }
    else{
        res.render("login")
    }
})



app.get("/totalcustomer",(req,res)=>{
    if(req.session.name){
     db.query('select*from customers',(err,results)=>{
        if(err){
            return res.status(500).json({error:err.message})
        }
        res.render("totalcustomer",{cu:results,name:req.session.name})
    })
    }
    else{
        res.render('login')
    }
})



app.get("/customerdetails/:id",(req,res)=>{
    if(req.session.name){
    const cids=req.params.id
    db.query('select * from customers left join  loan on customers.id = loan.customer_id where customers.id=?',[cids],(err,results)=>{
        if(err) throw err;
        db.query(`select *,(select count(*) from producttable where product_status="open" and l_id=?)as copen,
            (select count(*)from producttable where product_status="closed" and l_id=?)as closed,
            (select count(*)from producttable where product_status="auctioned" and l_id=?)as acution,
            (select count(*) from producttable where product_type="silver" and product_status="open" and l_id=?)as csilver, 
            (select count(*) from producttable where product_type="diamond" and product_status="open" and l_id=?)as cdiamond, 
            (select count(*) from producttable where product_type="gold" and product_status="open" and l_id=?)as cgold, 
            (select count(*) from producttable where product_type="silver" and product_status="closed" and l_id=?)as clsilver, 
            (select count(*) from producttable where product_type="diamond" and product_status="closed" and l_id=?)as cldiamond, 
            (select count(*) from producttable where product_type="gold" and product_status="closed" and l_id=?)as clgold,
            (select count(*) from producttable where product_type="silver" and product_status="auctioned" and l_id=?)as asilver, 
            (select count(*) from producttable where product_type="diamond" and product_status="auctioned" and l_id=?)as adiamond, 
            (select count(*) from producttable where product_type="gold" and product_status="auctioned" and l_id=?)as agold
            from loan where customer_id=?`,[cids,cids,cids,cids,cids,cids,cids,cids,cids,cids,cids,cids,cids],(err2,results2)=>{
            if(err2) throw err2;
            if(!results2||results2.length===0){
                return res.render("customerdetails",{products:results[0],lpro:[],cdetails:null,cdet:"no data",name:req.session.name})
            }
            console.log(results2);
            res.render('customerdetails',{products:results[0],lpro:results,cdetails:results2[0],cdet:null,name:req.session.name})
        })
            
    })
    }
    else{
        res.render('login')
    }
})


// app.get("/customerdetails/:id",(req,res)=>{
//     if(req.session.name){
//     const cids=req.params.id
//     db.query('select * from customers left join  producttable on customers.id = producttable.cid where customers.id=?',[cids],(err,results)=>{
//         if(err) throw err;
//         db.query(`select *,(select count(*) from producttable where product_status="open" and cid=?)as copen,
//             (select count(*)from producttable where product_status="closed" and cid=?)as closed,
//             (select count(*)from producttable where product_status="auctioned" and cid=?)as acution,
//             (select count(*) from producttable where product_type="silver" and product_status="open" and cid=?)as csilver, 
//             (select count(*) from producttable where product_type="diamond" and product_status="open" and cid=?)as cdiamond, 
//             (select count(*) from producttable where product_type="gold" and product_status="open" and cid=?)as cgold, 
//             (select count(*) from producttable where product_type="silver" and product_status="closed" and cid=?)as clsilver, 
//             (select count(*) from producttable where product_type="diamond" and product_status="closed" and cid=?)as cldiamond, 
//             (select count(*) from producttable where product_type="gold" and product_status="closed" and cid=?)as clgold,
//             (select count(*) from producttable where product_type="silver" and product_status="auctioned" and cid=?)as asilver, 
//             (select count(*) from producttable where product_type="diamond" and product_status="auctioned" and cid=?)as adiamond, 
//             (select count(*) from producttable where product_type="gold" and product_status="auctioned" and cid=?)as agold
//             from producttable where cid=?`,[cids,cids,cids,cids,cids,cids,cids,cids,cids,cids,cids,cids,cids],(err2,results2)=>{
//             if(err2) throw err2;
//             if(!results2||results2.length===0){
//                 return res.render("customerdetails",{products:results[0],lpro:[],cdetails:null,cdet:"no data",name:req.session.name})
//             }
//             res.render('customerdetails',{products:results[0],lpro:results,cdetails:results2[0],cdet:null,name:req.session.name})
//         })
            
//     })
//     }
//     else{
//         res.render('login')
//     }
// })


app.get('/history',(req,res)=>{
    if(req.session.name){
    db.query(`select * from customers`,(err,results)=>{
        if(err) throw err;
        db.query(`select * from closepawn`,(err2,results2)=>{
            if(err) throw err2;
            db.query(`select * from duetable`,(err3,results3)=>{
                if(err) throw err3;
                db.query(`select * from producttable`,(err4,results4)=>{
                    if(err4) throw err4
                    
                     res.render("history",{details:results,cpdetails:results2,dtdetails:results3,ptdetails:results4,name:req.session.name})
                })
            })
        })
       
    })
    }
    else{
        res.render("login")
    } 
})



// console.log(indexcide,pids);
// app.post('/printdata',(req,res)=>{
//     const it=req.body;
//     let lengths=it.items.length;
//     const {items}=req.body;
//     const {cidarr}=req.body;
//     console.log(items,"it is items");
//     console.log("it is cid",cidarr);

//     let indexcide=cidarr.filter((_,index)=>{
//         return index%2!==0 && index<=9;
//     })
//     console.log(indexcide);
    
//     for(let i=0;i<lengths;i++){
    
//         db.query( `select * from customers where id=?`,[indexcide[1]],(err,result)=>{
//         if(err)throw err;
//         db.query(`select * from producttable where product_id=?`,[items[i]],(err2,result2)=>{
//             if(err2)throw err2;
//             db.query(`select * from duetable where pro_id=?`,[items[i]],(err3,result3)=>{
//                 if(err3)throw err3;
//                 console.log(result,result2,result3);
//                  res.render("print")
//             }) 
//             })
//     })
//     }
//     }
   
    
// )
// Add 'async' here so we can use 'await'
app.get("/print",(req,res)=>{
    res.render("print");
})
// app.post('/printdata', async (req, res) => {
//     try {
//         const { items, cidarr } = req.body;
//         let lengths = items.length;

//         let indexcide = cidarr.filter((_, index) => index % 2 !== 0 && index <= 9);
        
//         // This array will hold the combined data for all products
//         let allReceiptData = [];

//         // We use a for...of loop with await to ensure queries finish in order
//         for (let i = 0; i < lengths; i++) {
//             // We use db.promise() if using mysql2, or wrap it in a Promise
//             const [customer] = await db.promise().query(`select * from customers where id=?`, [indexcide[1]]);
//             const [product] = await db.promise().query(`select * from producttable where product_id=?`, [items[i]]);
//             const [due] = await db.promise().query(`select * from duetable where pro_id=?`, [items[i]]);

//             allReceiptData.push({
//                 customer: customer[0],
//                 product: product[0],
//                 due: due[0]
//             });
//         }

//         // NOW we send the response ONLY ONCE, outside the loop
//         console.log(allReceiptData)
//         console.log("All data collected. Rendering page...");
//         res.render("print");

//     } catch (error) {
//         console.error(error);
//         if (!res.headersSent) {
//             res.status(500).send("Database Error");
//         }
//     }
// });

app.get('/printdata', async (req, res) => {
    try {
        const items = req.query.items.split(",").map(Number);
        const cidarr = req.query.cidarr.split(",");

        let indexcide = cidarr.filter((_, index) => index % 2 !== 0);

        let allReceiptData = [];

        for (let i = 0; i < items.length; i++) {
            const [customer] = await db.promise().query(
                `SELECT * FROM customers WHERE id=?`,
                [indexcide[1]]
            );
            const [product] = await db.promise().query(
                `SELECT * FROM producttable WHERE product_id=?`,
                [items[i]]
            );
            const [due] = await db.promise().query(
                `SELECT * FROM duetable WHERE pro_id=?`,
                [items[i]]
            );

            allReceiptData.push({
                customer: customer[0],
                product: product[0],
                due: due[0]
            });
        }

        res.render("print", { receipts:allReceiptData[0],details:allReceiptData,date:new Date() });

    } catch (err) {
        console.error(err);
        res.status(500).send("Error loading receipt");
    }
});

app.get("/addloan/:cid",(req,res)=>{
    const cid=req.params.cid;
    console.log(cid);
    if(req.session.name){
    res.render("addloan",{name:req.session.name,cid:cid});
    }
else{
    res.render("login")
 }  
})

app.post("/addloan",(req,res)=>{
    const{customerId,loan_amount,intrest_rate,dueDate}=req.body;
    console.log(customerId,loan_amount,intrest_rate,dueDate);
    db.query(`insert into loan(customer_id,loan_amount,intrest_rate,due_date) values(?,?,?,?)`,[customerId,loan_amount,intrest_rate,dueDate],(err,result)=>{
        if(err){
            res.redirect("/addloan/"+customerId+"?msg=err");
        };
        res.redirect("/addloan/"+customerId+"?msg=success");
    })
})




// app.get("/print/:prod_id/:cust_id",(req,res)=>{
//     let pid=req.params.prod_id;
//     let cid=req.params.cust_id;
//     console.log(pid);
//     console.log(cid);
//     db.query( `select * from customers where id=?`,[cid],(err,result)=>{
//         if(err)throw err;
//         db.query(`select * from producttable where product_id=?`,[pid],(err2,result2)=>{
//             if(err2)throw err2;
//             db.query(`select * from duetable where pro_id=?`,[pid],(err3,result3)=>{
//                 if(err3)throw err3;
//                 // console.log(result,result2,result3);
//                  res.render("print",{cd:result[0]})
//             }) 
//         })
//     })
//         // res.render("print",{cd:result})

    

// })

app.get('/acounts',(req,res)=>{
if(req.session.name){

const days = new Date();
const months = days.getMonth();
const ccc = months + 1;

    db.query(`select * from loan where month(loan_opened_at)=?`,[ccc],(err,results)=>{
        if(err) throw err;
        db.query(`select *from duetable where month(payment_date)=? `,[ccc],(err2,results2)=>{
            if(err2) throw err2;
            db.query(`select sum(due_amount_paid)as ggg from duetable where month(payment_date)=?`,[ccc],(err3,results3)=>{
                if(err3) throw err3;
                db.query(`select sum(loan_amount)as ggg from loan where month(loan_opened_at)=?`,[ccc],(err4,results4)=>{
                    if(err4)throw err4;
                    res.render("acounts",{bb:results4[0],bbb:results3[0],df:results2,dfs:results,name:req.session.name,message:null});
                })
                 
            })
           
        })
        
    })
}
else{
    res.render("login")
 }  
})



app.post("/filter",(req,res)=>{
    if(req.session.name){
    const{filterdate,filtermonth,filteryear}=req.body;
if(filterdate){
    db.query(`select * from loan where day(loan_opened_at)=?`,[filterdate],(err,results)=>{
        if(err) throw err;
        db.query(`select *from duetable where day(payment_date)=? `,[filterdate],(err2,results2)=>{
            if(err2) throw err2;
            db.query(`select sum(due_amount_paid)as ggg from duetable where day(payment_date)=?`,[filterdate],(err3,results3)=>{
                if(err3) throw err3;
                db.query(`select sum(loan_amount)as ggg from loan where day(loan_opened_at)=?`,[filterdate],(err4,results4)=>{
                    if(err4)throw err4;
                    res.render("acounts",{bb:results4[0],bbb:results3[0],df:results2,dfs:results,name:req.session.name,message:null});
                })
                 
            })
           
        })
        
    })
}



else if(filtermonth){
    db.query(`select * from producttable where month(product_opened_date)=?`,[filtermonth],(err,results)=>{
        if(err) throw err;
        db.query(`select *from duetable where month(payment_date)=? `,[filtermonth],(err2,results2)=>{
            if(err2) throw err2;
            db.query(`select sum(due_amount_paid)as ggg from duetable where month(payment_date)=?`,[filtermonth],(err3,results3)=>{
                if(err3) throw err3;
                db.query(`select sum(loan_amount)as ggg from producttable where month(product_opened_date)=?`,[filtermonth],(err4,results4)=>{
                    if(err4)throw err4;
                    res.render("acounts",{bb:results4[0],bbb:results3[0],df:results2,dfs:results,name:req.session.name,message:null});
                })
                 
            })
           
        })
        
    })
}



else if(filteryear){
    db.query(`select * from producttable where year(product_opened_date)=?`,[filteryear],(err,results)=>{
        if(err) throw err;
        db.query(`select *from duetable where year(payment_date)=? `,[filteryear],(err2,results2)=>{
            if(err2) throw err2;
            db.query(`select sum(due_amount_paid)as ggg from duetable where year(payment_date)=?`,[filteryear],(err3,results3)=>{
                if(err3) throw err3;
                db.query(`select sum(loan_amount)as ggg from producttable where year(product_opened_date)=?`,[filteryear],(err4,results4)=>{
                    if(err4)throw err4;
                    res.render("acounts",{bb:results4[0],bbb:results3[0],df:results2,dfs:results,name:req.session.name,message:null});
                })
                 
            })
           
        })
        
    })
}



else if(filteryear && filterdate && filtermonth){
    db.query(`select * from producttable where year(product_opened_date)=?, day(product_opened_date)=?, month(product_opened_date)=?`,[filteryear,filterdate,filtermonth],(err,results)=>{
        if(err) throw err;
        db.query(`select *from duetable where year(payment_date)=?, day(product_opened_date)=? ,month(product_opened_date)=? `,[filteryear,filterdate,filtermonth],(err2,results2)=>{
            if(err2) throw err2;
            db.query(`select sum(due_amount_paid)as ggg from duetable where year(payment_date)=?,day(product_opened_date)=?, month(product_opened_date)=?`,[filteryear,filterdate,filtermonth],(err3,results3)=>{
                if(err3) throw err3;
                db.query(`select sum(loan_amount)as ggg from producttable where year(product_opened_date)=?,day(product_opened_date)=?,month(product_opened_date)=?`,[filteryear,filterdate,filtermonth],(err4,results4)=>{
                    if(err4)throw err4;
                    res.render("acounts",{bb:results4[0],bbb:results3[0],df:results2,dfs:results,name:req.session.name,message:null});
                   
                })
                 
            })
           
        })
        
    })
}
}
 else{
     res.render("login");
}
})



app.get("/addrecord/:id",(req,res)=>{
    if(req.session.name){
    const cids=req.params.id
    res.render("addrecord",{customerid:cids,name:req.session.name})
    }
    else{
        res.render("login")
    }
})





app.get("/editrecord/:id/:ids",(req,res)=>{
    if(req.session.name){
        const cid=req.params.id
        const pid=req.params.ids
        const aa=parseInt(pid)
        // console.log(typeof(aa));
        
        db.query("select * from producttable where product_id=?",[aa],(err,results)=>{
            if(err)throw err;
            res.render("editrecord",{customerid:cid,productid:pid,name:req.session.name,pdata:results});
        })
        
    
    }
    else{
        res.render("login")
    }
})

// 
// 
app.post("/editrecord/:id",upload.single('productPhoto'),(req,res)=>{
    if(req.session.name){
   const cid=req.params.id;
    const{productName,productId,productType,productgrossWeight,productnetWeight,editpurityvalue,extrafilede,estimatedAmount,loanAmount,intrestRate,dueDate}=req.body;
    let sql,data;
    if(req.file){
        const productPhoto="/uploads/"+req.file.filename;
        sql='update producttable set product_name=?,product_type=?,product_net_weight=?,estimated_amount=?,loan_amount=?,interest_rate=?,due_date=?,product_image=?,product_purity=?,current_rate=?,product_gross_weight=? where product_id=?';
        data=[productName,productType,productnetWeight,estimatedAmount,loanAmount,intrestRate,dueDate,productPhoto,editpurityvalue,extrafilede,productgrossWeight,productId]
        console.log(productId,productType,productgrossWeight,productnetWeight,editpurityvalue,extrafilede,estimatedAmount,loanAmount,intrestRate,productPhoto);
    }else{
        sql='update producttable set product_name=?,product_type=?,product_net_weight=?,estimated_amount=?,loan_amount=?,interest_rate=?,due_date=?,product_purity=?,current_rate=?,product_gross_weight=? where product_id=?';
        data=[productName,productType,productnetWeight,estimatedAmount,loanAmount,intrestRate,dueDate,editpurityvalue,extrafilede,productgrossWeight,productId]
         console.log(productId,productType,productgrossWeight,productnetWeight,editpurityvalue,extrafilede,estimatedAmount,loanAmount,intrestRate);
    }
    db.query(sql,data,(err,results)=>{
        if(err)throw err;
        res.redirect("/customerdetails/"+cid)
    })
    }
    else{
        res.render("login")
    }
    


})







app.get('/productdetails/:id',(req,res)=>{
    if(req.session.name){
    const cids=req.params.id;
    db.query(`select * from producttable where L_id=?`,[cids],(err,result)=>{
        if(err)throw err;

        if(result.length==0 || !result){
            return res.render("productdetails",{message:"no data availabel",result:null,name:req.session.name,lid:cids})
        }
       return res.render("productdetails",{message:null,result:result,name:req.session.name,lid:cids})
    })
}
else{
    res.render("login")
}
})



app.get("/addintrest/:id",(req,res)=>{
    if(req.session.name){
    const cids=req.params.id;
    res.render("addintrest",{ids:cids,name:req.session.name})
    }
    else{
        res.render("login")
    }
})



app.get("/closepawn/:id",(req,res)=>{
    if(req.session.name){
    const cids=req.params.id;
    db.query("select * from producttable where product_id=?",[cids],(err,results)=>{
        if(err){
            res.send("error")
        }
        res.render("closepawn",{ids:results[0],name:req.session.name})
    })
    }else{
        res.render("login")
    }
    
})



app.post('/clspawn',(req,res)=>{
    if(req.session.name){
    const{cpproductId,cploanamount,cpamountpaid,cpname,cpstatus}=req.body;
    db.query("insert into closepawn(prod_id,amount_paid,cname,loanamount,productstatus)values(?,?,?,?,?)",[cpproductId,cpamountpaid,cpname,cploanamount,cpstatus],(err)=>{
        if(err){
            console.error("Insert error:", err); 
        return res.send("error inserting"); 
        }
        db.query("update producttable set product_status=? where product_id=?",[cpstatus,cpproductId],(err2,results2)=>{
            if(err2){
               console.error("Update error:", err2); 
            return res.send("error updating");    
            }
        })
        db.query("update loan set loan_status=? where loan_id=?",[cpstatus,cpproductId],(err2,results2)=>{
            if(err2){
               console.error("Update error:", err2); 
            return res.send("error updating");    
            }
        })
        res.redirect("productdetails/"+cpproductId);
    })
    }
    else{
        res.render("login")
    }
})



app.post("/intrest",(req,res)=>{
    if(req.session.name){
    const{productId,amountpaid,paymentmethod,ipname}=req.body;
    db.query("insert into duetable(pro_id,due_amount_paid,mode,name)values(?,?,?,?)",[productId,amountpaid,paymentmethod,ipname],(err)=>{
        if(err){
            res.send("error")
        }
        res.redirect("productdetails/"+productId);
    })
    }
    else{
        res.render("login")
    }
})

app.post('/addrecorddetails',upload.single('productPhoto'),(req,res)=>{
    if(req.session.name){
    const{customerId,productName,productType,productgrossWeight,productnetWeight,productpurity,cgrate,estimatedAmount,loanAmount,intrestRate,dueDate}=req.body;
    // console.log(customerId,productName,productType,productgrossWeight,productnetWeight,productpurity,cgrate,estimatedAmount,loanAmount,intrestRate,dueDate)
    if(estimatedAmount<loanAmount){
        res.send("lone amount is greater then estimated")
    }else{
    const productPhoto='/uploads/'+req.file.filename;
    db.query('insert into producttable(cid,product_name,product_type,product_net_weight,estimated_amount,loan_amount,interest_rate,due_date,product_image,product_purity,current_rate,product_gross_weight)values(?,?,?,?,?,?,?,?,?,?,?,?)',[customerId,productName,productType,productnetWeight,estimatedAmount,loanAmount,intrestRate,dueDate,productPhoto,productpurity,cgrate,productgrossWeight],(err)=>{
    if(err)throw err;
    res.redirect('customerdetails/'+customerId);
    })
    }
      }
    else{
        res.render("login")
    }
  
})



app.get('/search',(req,res)=>{
    if(req.session.name){
    const q=req.query.q;
    db.query('select * from customers where aadhar = ?',[q],(err,results)=>{
        if(err){
            return res.status(500).json({error:err.message})
        }
        if(!results||results.length==0){
            return res.render('search',{sr:[],message:"notfound",name:req.session.name});
        }
         res.render('search',{sr:results,message:null,name:req.session.name})
    })
    }
    else{
        res.render('login')
    }
})



app.post('/addnew',(req,res)=>{
    if(req.session.name){
    const names=req.body;
    res.send('added successfully')
    }
    else{
        res.render('login')
    }
})



app.post('/addcustomer',(req,res)=>{
    if(req.session.name){
    const {name,fathername,dob,phonenumber,occupation,address}=req.body;
    if(!name||!fathername||!dob||!phonenumber||!occupation||!address){
        return res.status(500);
    }
    res.json({message:'user register succsfully'})
    }
    else{
        res.render("login")
    }
})


app.get('/logout',(req,res)=>{
    if(req.session.name){
    req.session.destroy();
    res.redirect('/')
    }
    else{
        res.render("login")
    }
})





// d

     //      console.log(items[i]);
    //      db.query(`select * from producttable where product_id=?`,[items[i]],(err,resutls)=>{
    //         if(err)throw err;
    //         console.log(resutls);
    //  })

app.use((req,res)=>{
    res.render("vp")
})


function formatNumber(num){
    if(num>=10000000){
        return"₹."+(num/10000000).toFixed(2).replace(/\.00$/, '')+'cr';
    }else if(num>=100000){
        return"₹." +(num/100000).toFixed(2).replace(/\.00$/,'')+'L';
    }else if(num>=1000){
        return"₹." +(num/1000).toFixed(2).replace(/\.00$/,'')+'k';
    }else{
        return"₹."+num.toString();
    }
}
function formatNumbers(num){
    if(num>=10000000){
        return"₹."+(num/10000000).toFixed(0).replace(/\.00$/, '')+'cr';
    }else if(num>=100000){
        return"₹." +(num/100000).toFixed(0).replace(/\.00$/,'')+'L';
    }else if(num>=1000){
        return"₹." +(num/1000).toFixed(0).replace(/\.00$/,'')+'k';
    }else{
        return"₹."+num.toString();
    }
}


function formatd(num){
    num=Number(num)
    if(num>=10000000){
        return(num/10000000).toFixed(2).replace(/\.00$/, '')+'cr';
    }else if(num>=100000){
        return(num/100000).toFixed(2).replace(/\.00$/,'')+'L';
    }else if(num>=1000){
        return(num/1000).toFixed(2).replace(/\.00$/,'')+'k';
    }else{
        return num.toString();
    }
}
app.locals.formatd=formatd;
app.locals.formatNumber=formatNumber;
app.locals.formatNumbers=formatNumbers;



app.listen(process.env.PORT||3000,"0.0.0.0",()=>{
    console.log("app started in 3000")
});
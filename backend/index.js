const express = require('express')
const cors = require('cors')
const nodemailer = require("nodemailer");
const mongoose = require('mongoose')
const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])

const app = express()

app.use(cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
}))
app.use(express.json())

app.post("/adminlogin", function(req,res){

    const username = req.body.username
    const password = req.body.password

    if(username === "admin" && password === "admin123"){
        res.send(true)
    }
    else{
        res.send(false)
    }

})
mongoose.connection.on("disconnected", function(){
    console.log("MongoDB Disconnected")
})

mongoose.connection.on("reconnected", function(){
    console.log("MongoDB Reconnected")
})

mongoose.connection.on("error", function(error){
    console.log("MongoDB Error:", error.message)
})

mongoose.connect("mongodb+srv://ayishasheerin123_db_user:2yx1a0FaBJOITgNy@cluster0.rpdplnh.mongodb.net/passkey").then(function(){
    console.log("Database Connected")
}).catch(function(error){
    console.log("Database Connection Failed:", error.message)
})

const credentialSchema = new mongoose.Schema({
    user: String,
    pass: String
})

const credential = mongoose.model("credential", credentialSchema, "bulkmail")




app.post("/sendmail", async function(req,res){


    const msg = req.body.msg
    const subject = req.body.subject
    const emaillist = req.body.emaillist

    if(!msg || !msg.trim() || !subject || !subject.trim() || !Array.isArray(emaillist) || emaillist.length === 0){
        return res.send(false)
    }

    if(mongoose.connection.readyState !== 1){
        console.log("Database is not connected")
        return res.send(false)
    }

    try{

const data = await credential.findOne()



if(!data || !data.user || !data.pass){
    console.log("Gmail credentials not found")
    return res.send(false)
}

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: data.user,
                pass: data.pass
            }
        })

        await transporter.verify()

        for(var i = 0; i < emaillist.length; i++){

            await transporter.sendMail({
                from: data.user,
                to: emaillist[i],
                subject: subject,
                text: msg
            })

            console.log("Mail Sent to " + emaillist[i])
        }

        await mail.create({
            subject: subject,
            message: msg,
            emails: emaillist,
            status: "Success"
        })

        console.log("Mail History Saved")

        res.send(true)

    }
    catch(error){

        console.log("Mail Error:", error.message)

        try{
            await mail.create({
                subject: subject,
                message: msg,
                emails: emaillist,
                status: "Failed"
            })
        }
        catch(saveError){
            console.log("History Save Error:", saveError.message)
        }

        res.send(false)
    }
})


app.get("/history", async function(req,res){

    try{
        const data = await mail.find().sort({_id:-1})
        res.send(data)
    }
    catch(error){
        console.log(error)
        res.send(false)
    }

})

app.listen(5000,function(){
    console.log("Server is running on port 5000")
})


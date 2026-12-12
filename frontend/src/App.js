import background from "./background.png"
import { useState , useEffect } from "react"
import axios from "axios"

import * as XLSX from "xlsx"

function App(){

  const [msg,setmsg] = useState("")
  const [isLoggedIn, setisLoggedIn] = useState(false)
const [adminUser, setadminUser] = useState("")
const [adminPass, setadminPass] = useState("")
  const [subject,setsubject] = useState("")
  const [status,setstatus] = useState(false)
  const [emaillist,setemaillist] = useState([])
  const [filename,setfilename] = useState("")
  const [history,sethistory] = useState([])


function validateEmail(email){
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}


  function handlesubject(evt){
    setsubject(evt.target.value)
  }
  function handlemsg(evt){
    setmsg(evt.target.value)
  }

    function handlefile(event){
 const file = event.target.files[0]
 setfilename(file.name)
    const reader = new FileReader()
    reader.onload = function (event){
        const data = event.target.result
        const workbook = XLSX.read(data, { type: "binary" })
        const sheetnames = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetnames]
        const emaillist = XLSX.utils.sheet_to_json(worksheet, { header: 'A'})
        const totalemail = emaillist.map(function(item){return item.A})
        console.log(totalemail)
        setemaillist(totalemail)
        if(totalemail.length === 0){
         alert("No email addresses found in the file")
        setemaillist([])
          setfilename("")
            return
}

    }
    reader.readAsArrayBuffer(file);
    }
    function removefile(){
  setemaillist([])
  setfilename("")
}
function handlelogin(){

  axios.post("https://backend-xi-beryl-39.vercel.app/adminlogin", {
    username: adminUser,
    password: adminPass
  })
  .then(function(data){

    if(data.data === true){
      setisLoggedIn(true)
      alert("Login Successful")
    }
    else{
      alert("Invalid Username or Password")
    }

  })
  .catch(function(error){
    console.log(error)
    alert("Login Failed")
  })

}
function send()
{
  
   setstatus(true)
  axios.post("https://backend-xi-beryl-39.vercel.app/sendmail", {msg:msg, subject:subject, emaillist:emaillist})
  .then(function(data)
    {
      if (data.data === true)
      {
        alert("Mail Sent Successfully")
        setemaillist([])
         setsubject("")
        setmsg("")
         setfilename("")
        
      }
      else{
        alert("Mail Not Sent")
      }
      setstatus(false)
  })
  .catch((err) => {
    console.log(err.message)
    alert("Something went wrong. Please try again later.")
    setstatus(false)
  })
}
function getHistory(){
    axios.get("https://backend-xi-beryl-39.vercel.app/history").then(function(data){
        console.log("History Response:", data.data)

        if(Array.isArray(data.data)){
            sethistory(data.data)
        }
        else{
            sethistory([])
        }

    }).catch(function(error){
        console.log(error)
    })
}
useEffect(function(){
    getHistory()
}, [])
return(
  !isLoggedIn ? (
  <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
    <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
      <h1 className="text-3xl font-bold text-center mb-2">
        Admin Login
      </h1>

      <p className="text-center text-slate-500 mb-6">
        Login to access Bulk Mail App
      </p>

      <input
        type="text"
        placeholder="Username"
        value={adminUser}
        onChange={function(event){setadminUser(event.target.value)}}
        className="w-full border rounded-lg p-3 mb-4"
      />

      <input
        type="password"
        placeholder="Password"
        value={adminPass}
        onChange={function(event){setadminPass(event.target.value)}}
        className="w-full border rounded-lg p-3 mb-5"
      />

      <button
        onClick={handlelogin}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold"
      >
        Login
      </button>
    </div>
  </div>
) : (
  <div className="min-h-screen bg-cover bg-center bg-no-repeat px-4 py-12" style={{backgroundImage: `url(${background})`}}>
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-10">
  <h1 className="text-4xl font-bold text-slate-900 mb-4">Bulk Mail App</h1>
  <button
  onClick={function(){
    setisLoggedIn(false)
    setadminUser("")
    setadminPass("")
  }}
  className="bg-red-500 text-white px-5 py-2 rounded-lg mt-3"
>
  Logout
</button>
        <p className="text-slate-500 text-lg">We help you send bulk emails easily without any hard work. Upload your contact file, write your message and send it in just a few clicks.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-100">
        <h2 className="text-lg font-semibold text-slate-800 mb-2">Upload Contact File</h2>
        <p className="text-sm text-slate-500 mb-4">Upload your Excel or CSV file here</p>
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-blue-300 bg-blue-50 rounded-xl p-10 cursor-pointer hover:bg-blue-100">
          <p className="text-4xl mb-3">📂</p>
          <p className="text-slate-700 font-semibold mb-2">Drag and drop your file here</p>
          <p className="text-slate-400 text-sm mb-5">or choose a file from your device</p>
          <span className="bg-blue-600 text-white px-6 py-2.5 rounded-lg">Choose File</span>
          <input onChange={handlefile} type="file" accept=".csv,.xlsx,.xls" className="hidden" />
        </label>
        {filename && (
  <div className="flex items-center justify-between mt-3">
    <p className="text-sm text-green-600">
      Uploaded File: {filename}
    </p>

    <button onClick={removefile}className="text-sm text-red-600 font-semibold">
      Remove File
    </button>
  </div>
)}
        <div className="mt-6">
          <label className="block text-slate-800 font-semibold mb-2">Email Subject</label>
          <input type="text" onChange={handlesubject} value={subject} placeholder="Enter your email subject" className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none focus:border-blue-500" />
        </div>

        <div className="mt-6">
          <label className="block text-slate-800 font-semibold mb-2">Write Your Email</label>
          <textarea onChange={handlemsg} value={msg} rows="7" placeholder="Write your email message here..." className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none resize-none focus:border-blue-500"></textarea>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-xl p-5">
            <p className="text-sm text-slate-500">Total Mails</p>
            <h2 className="text-3xl font-bold text-blue-700">{emaillist.length}</h2>
          </div>

          
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 mt-4">
          <h2 className="font-semibold text-slate-800 mb-3">Recipient Email List</h2>

<div className="max-h-48 overflow-y-auto">
  {emaillist.map(function(email, index){
    return(
      <div key={index} className="flex items-center justify-between bg-blue-50 rounded-lg p-3 mb-2 gap-2">
        <p className="text-sm text-slate-600 break-all">
          {index + 1}. {email}
        </p>

        <span className={validateEmail(email) ? "text-green-600 text-sm" : "text-red-600 text-sm"}>
          {validateEmail(email) ? "Valid" : "Invalid"}
        </span>
      </div>
    )
  })}
</div>


<button onClick={send} disabled={status} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-4 rounded-xl mt-6 transition">
    {status ? "Sending..." : "Send Bulk Mail"}
</button>
</div>

</div>

<div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-100 mt-8">

    <h2 className="text-2xl font-bold text-slate-800 mb-6">
        Email History
    </h2>

    {history.length === 0 ? (
        <p className="text-slate-500">No email history found</p>
    ) : (
        history.map(function(item,index){
            return(
                <div key={item._id} className="border border-slate-200 rounded-xl p-5 mb-4">

                    <h3 className="font-semibold text-blue-700 mb-2">
                        {item.subject}
                    </h3>

                    <p className="text-sm text-slate-600 mb-3">
                        {item.message}
                    </p>

                    <p className="text-sm text-slate-500 mb-2">
                        Total Recipients: {item.emails.length}
                    </p>

                    <p className="text-xs text-slate-400">
                        {new Date(item.date).toLocaleString()}
                    </p>

                    <div className="mt-3">
                        {item.emails.map(function(email,emailIndex){
                            return(
                                <p key={emailIndex} className="text-sm text-slate-600 bg-blue-50 rounded-lg p-2 mb-2">
                                    {email}
                                </p>
                            )
                        })}
                    </div>

                </div>
            )
        })
    )}

</div>

</div>
</div>

  )
)
}


   

export default App;

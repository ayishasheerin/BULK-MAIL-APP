const fileInput = document.getElementById("fileinput")

fileInput.addEventListener("change", (event) => {
    const file = event.target.files[0]
    const reader = new FileReader()
    reader.onload = function (event){
        const data = event.target.result
        const workbook = XLSX.read(data, { type: "binary" })
        const sheetnames = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetnames]
        const emaillist = XLSX.utils.sheet_to_json(worksheet, { header: 'A'})

    }
    reader.readAsArrayBuffer(file);
})
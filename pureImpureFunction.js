// pure function same input ke liye same output dene wala it will never modify external value jo function ke bahar se use hoti ho 

function add(a,b)
{
    return a+b
}
console.log(add(2,5))

// impure function jo ki external variable ko modify krta hai --is example me total variable ki value modify hogai 

let total=2
function add(a)
{
    total= a+total
    return total
}
console.log(add(3))
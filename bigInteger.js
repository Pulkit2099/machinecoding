// BigInt is a primitive data type in JavaScript used to represent integers larger than the maximum safe integer supported by the Number type. We create it by adding an n suffix or using the BigInt() constructor. It is useful when working with very large integer values, such as large IDs or counters. However, BigInt cannot be directly mixed with Number in arithmetic operations
// piche n lagta hai 
// normal number ki range hoti hai \[-(2^{53}-1) \text{ to } (2^{53}-1)]

// BigInt बनाने के दो तरीके हैं:
const num1 = 12345678901234567890n;    //piche n lagao 
// ya
const num2 = BigInt("12345678901234567890"); //bigint keyword use karo 


//imp point 
// bigint aur number ka kabhi bhi direct arthmetic operation nhi hota hai 
const a = 10n;
const b = 20;

console.log(a + b); // TypeError

// लेकिन comparison कर सकते हैं:
console.log(10n == 10);  // true
console.log(10n === 10); // false


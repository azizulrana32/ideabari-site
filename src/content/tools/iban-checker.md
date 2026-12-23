---
title: "IBAN Checker"
subtitle: "Check the length and check digits before you send money"
seoTitle: "IBAN Checker: Validate and Format an IBAN Online"
description: "Check an IBAN before a transfer: country, length and check digits (mod 97), then copy it neatly formatted. The number never leaves your device."
badge: Free
icon: bank
app: iban
order: 13
---
## What the checker does

An IBAN is an international bank account number. It starts with a country code and two check digits, followed by the bank and account number. The checker looks at three things:

1. **Country:** does this country use IBAN?
2. **Length:** every country has a fixed length. Germany has 22 characters, the Netherlands 18, France 27, Norway 15.
3. **Check digits:** the whole number must leave a remainder of 1 when divided by 97. This catches every single wrong character and nearly all swapped neighbours.

The number is checked in your browser and is not sent anywhere.

## What it cannot tell you

A valid result means the number is **well formed**. It does not mean the account exists, is open, or belongs to the person who gave it to you. Only a bank can confirm that.

So before a larger payment:

- Compare the name your bank shows with the name you expect. Many European banks now check this for you before a transfer.
- If someone emails you a **new** IBAN for an invoice, call them on a number you already know. Changed bank details are a very common fraud.

## Tips for typing an IBAN

Spaces do not matter. On paper an IBAN is written in groups of four, in online forms usually without spaces. The tool gives you both versions to copy.

Paying in instalments? The [EMI calculator](/tools/emi-calculator/) shows the monthly amount and the total interest.

## FAQ

**Is it safe to enter my IBAN here?**
The number stays on your device. We do not receive or store it.

**Do the United States and Bangladesh use IBAN?**
No. Banks there use an account number with a routing number, and a SWIFT/BIC code for transfers from abroad.

**What is the difference between IBAN and BIC?**
The IBAN names the account. The BIC, also called SWIFT code, names the bank.

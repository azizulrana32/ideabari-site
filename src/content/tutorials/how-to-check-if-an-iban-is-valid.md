---
title: "How to Check if an IBAN Is Valid Before You Pay"
description: "Check an IBAN in three steps: country, length and check digits. See a worked example, common mistakes, and why a valid IBAN can still be the wrong account."
date: 2026-12-25
tag: Guide
featured: false
---

An IBAN is valid when three things fit: the country code uses IBAN, the length is right for that country, and the check digits pass a simple sum called mod 97. You can test all three in a few seconds with our free [IBAN checker](/tools/iban-checker/). It runs in your browser, so the number is not sent to us.

One warning before you start. "Valid" only means the number is well formed. It does not prove that the account exists, or that it belongs to the person you want to pay.

## What do the parts of an IBAN mean?

Take this standard example from Germany: **DE89 3704 0044 0532 0130 00**.

- **DE** is the country code.
- **89** is the pair of check digits.
- **3704 0044** is the bank code.
- **0532 0130 00** is the account number.

Every IBAN starts the same way, with two letters and two digits. What follows is the country's own account format, so the order and length change from place to place. The spaces are only there to help you read it.

## How long should an IBAN be?

Each country has one fixed length. If yours is a character short or long, it is wrong, and there is no need to check anything else.

- Norway: 15
- Belgium: 16
- Netherlands: 18
- Germany, Ireland and the United Kingdom: 22
- Spain: 24
- France and Italy: 27
- Malta: 31

The US does not use IBAN. Banks there ask for an account number and a routing number, plus a SWIFT/BIC code for money arriving from abroad.

## How do you check an IBAN with the tool?

1. Open the [IBAN checker](/tools/iban-checker/) and paste the number. Spaces do not matter.
2. Read the message under the box. If something is wrong, it says whether the problem is the country, the length or the check digits.
3. If the number passes, copy it in the form you need: in groups of four for paper, or without spaces for an online form.

We tested it with the German example above:

- The correct number passes.
- With the last digit changed from 0 to 9, it reports that the check digits do not fit.
- With the last digit missing, it says that Germany needs 22 characters and this has 21.
- With a number that starts with US, it says that the US does not use IBAN.

## How does the check digit sum work?

You never have to do this by hand, but it shows why typing errors get caught.

1. Move the first four characters to the end. DE89 3704 0044 0532 0130 00 becomes 3704 0044 0532 0130 00 DE89.
2. Turn each letter into a number: A is 10, B is 11, and so on up to Z, which is 35. D becomes 13 and E becomes 14.
3. Divide the long number you now have by 97. If the remainder is exactly **1**, the check digits fit.

For our example the remainder is 1. Change the last digit to 9 and the remainder becomes 50, so the mistake shows up straight away. Any single wrong digit is caught this way, and so are nearly all cases where two neighbouring digits were swapped.

## Why was my IBAN rejected?

These are the usual reasons:

- **A character is missing.** This often happens when you copy from a PDF or a photo.
- **The letter O was typed instead of zero**, or the letter I instead of 1.
- **An old account number was used**, without the country code and check digits.
- **The number is a BIC.** A BIC, or SWIFT code, names the bank and has 8 or 11 characters. The IBAN names the account.

Do not try to repair an IBAN by guessing, and do not build one yourself from an old account number. The ECBS information page on IBANs says only the bank that holds the account can give the correct IBAN. Ask the person you are paying to copy it again from their bank app or statement.

## Why can a valid IBAN still be the wrong account?

Because the sum knows nothing about people. A fraudster's IBAN passes the test just as easily as your landlord's.

That is why the name check matters. Under the EU's Instant Payments Regulation, banks in the euro area have had to offer a service called **Verification of Payee** since 9 October 2025. Countries in the EU that do not use the euro have until July 2027. According to the European Central Bank, the check is free for the payer and covers both standard and instant euro transfers. Before you confirm, your bank tells you whether the name and the IBAN match, nearly match, or do not match.

Before a large or first-time payment:

- **Read the name result** and stop if it says "no match". For a near match, check the spelling with the person.
- **Be careful with changed bank details.** If an email says a supplier has a new IBAN, call them on a number you already had, not one from that email.
- **Send a small amount first** if you are unsure, and ask whether it arrived.

If you have already paid the wrong account, contact your bank straight away.

## FAQ

**Is it safe to type my IBAN into an online checker?**
It depends on the site. Ours does the check inside your browser and does not send or store the number.

**Can an IBAN checker show me the account holder's name?**
No. Only the bank has that information. Use the name check in your own bank's app.

**Does a valid IBAN mean the account is open?**
No. It only means the country, length and check digits fit together.

## Sources

- [European Central Bank: Instant Payments Regulation](https://www.ecb.europa.eu/paym/retail/instant_payments/html/instant_payments_regulation.en.html)
- [European Payments Council: Verification Of Payee](https://www.europeanpaymentscouncil.eu/what-we-do/other-schemes/verification-payee)
- [ECBS: International Bank Account Number (IBAN)](https://www.ecbs.org/iban.htm)
- [IBAN.com: IBAN structure by country](https://www.iban.com/structure)

Written by Md Azizul Islam, Idea Bari. Spotted a mistake? [Tell us](/contact).

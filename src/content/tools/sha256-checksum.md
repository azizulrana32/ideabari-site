---
title: "File Checksum Checker (SHA-256)"
subtitle: "Check that a download is complete and has not been changed"
seoTitle: "SHA-256 Checksum Checker for Files, No Upload"
description: "Get the SHA-256, SHA-1, SHA-384 or SHA-512 of a file and compare it with the official checksum. The file stays on your device."
badge: Free
icon: lock
app: filehash
order: 23
---
## Check a download in three steps

1. Download the file and find its checksum on the official page. It is a long line of letters and numbers, often called SHA-256.
2. Choose the file here and paste that checksum into the box.
3. A green line means the file is exactly the same. A red one means it is not. In that case do not open it, and download it again from the official page.

## What is a checksum?

A checksum is like a fingerprint. It is worked out from every byte of the file. If a single letter changes, the whole line changes. So you can see that a download broke off, or that somebody changed the file on the way.

Drivers, Linux images, wallets and many open source programs come with one.

## What it cannot tell you

A match shows that your file equals the one the checksum was made from. It does not show that the program is harmless. If the page itself is fake, its checksum is worthless too, so always take the checksum from the maker's own site.

## The same without this page

- **Windows:** open PowerShell and type `Get-FileHash file.zip`
- **macOS:** open Terminal and type `shasum -a 256 file.zip`
- **Linux:** open a terminal and type `sha256sum file.zip`

## FAQ

**Is my file uploaded?**
No. The browser reads it on your device, so it also works for private files. Files up to about 1.5 GB are possible, less on a phone.

**Why is there no MD5?**
MD5 is broken: two different files can be made with the same MD5. It is not good enough to prove that a file is safe. SHA-1 has the same weakness and is shown only because older pages still use it.

**Are capital letters important?**
No. The tool accepts both, and it also reads lines where the file name stands after the checksum.

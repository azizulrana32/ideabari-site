---
title: "How to Verify a SHA-256 Checksum (Windows, Mac, Linux)"
description: "Check that a download is complete and unchanged. Verify a SHA-256 checksum in your browser, or with one command on Windows, Mac or Linux."
date: 2026-12-26
tag: Guide
featured: false
---

To verify a download, work out its SHA-256 checksum and compare it with the one on the maker's official page. If every character matches, your file is the same as theirs. If even one differs, delete the file and download it again.

The quickest way is our free [checksum checker](/tools/sha256-checksum/). You choose the file, paste the official checksum, and it tells you whether they match. The file stays on your device. If you prefer to type a command, all three systems can do it too, and the steps are below.

## What is a SHA-256 checksum?

It is a fingerprint of a file. A formula reads every byte and produces a line of 64 letters and numbers. The same file always gives the same line. Change one letter inside the file and the line comes out completely different.

You will also see it called a hash, a digest or a SHA-256 sum. The file's name does not matter. You can rename a file and its checksum stays the same.

## When is it worth checking?

You do not need this for every photo or PDF. It is a good habit for:

- **operating system images**, such as an Ubuntu ISO, before you put one on a USB stick
- **firmware and BIOS updates**, where a broken file can damage a device
- **crypto wallets and password managers**, which criminals like to copy
- **large files** that stopped and started again during the download
- **a file you got from a mirror site** and not from the maker

## How do I check it in the browser?

1. Open the official download page and find the checksum. Look for "SHA-256", "checksums", or a small file called SHA256SUMS.
2. Open the [checksum checker](/tools/sha256-checksum/) and choose your downloaded file.
3. Paste the official checksum into the box. Green means it matches. Red means it does not.

Capital and small letters make no difference. Files of up to about 1.5 GB work in the browser. For something bigger, like a full Linux image, use one of the commands below.

## How do I check it on Windows?

1. Open the folder with the file, right-click an empty spot and choose **Open in Terminal**. On Windows 10, hold Shift while you right-click and choose the PowerShell option.
2. Type this, with your own file name, and press Enter:

`Get-FileHash .\file.iso`

Windows uses SHA-256 unless you ask for something else, according to Microsoft's documentation. The long line under "Hash" is your checksum.

To let the computer do the comparing, paste the official checksum between the quotes:

`(Get-FileHash .\file.iso).Hash -eq "PASTE-CHECKSUM-HERE"`

It answers **True** or **False**.

## How do I check it on a Mac?

1. Open **Terminal** from Applications, then Utilities.
2. Type `shasum -a 256` and a space, then drag the file into the window. The path fills itself in.
3. Press Enter and compare the line with the official one.

## How do I check it on Linux?

Open a terminal in the download folder and type:

`sha256sum file.iso`

If you also downloaded the project's SHA256SUMS file into the same folder, this checks it for you:

`sha256sum -c SHA256SUMS --ignore-missing`

A good file shows **OK** after its name.

## What should I do if it does not match?

Do not open the file. Then go through these in order:

1. **Check that you compared the right thing.** Pages often list several versions. Make sure the version, the system (Windows, Mac, ARM) and the type (SHA-256, not SHA-512 or MD5) are the same.
2. **Download it again** from the official page. A broken download is a common cause.
3. **If it still fails,** use another network or mirror, and tell the project. Do not install it in the meantime.

## What a match does not prove

A match shows that your file equals the one the checksum was made from. It does not show that the program is safe. If a fake website offers a harmful file, it can publish a matching checksum next to it.

So the source of the checksum matters most. Type the maker's address yourself and do not trust an advert in the search results. Some projects add a digital signature as well. Ubuntu, for example, signs its checksum file, and its guide shows how to verify that signature with a tool called GPG.

## Is MD5 or SHA-1 good enough?

Not for safety. Microsoft says MD5 and SHA-1 are no longer considered secure and should be used only for simple checks that a file has not changed by accident. The US standards body NIST deprecated SHA-1 in 2011. If a page offers a choice, take SHA-256 or SHA-512.

## FAQ

**How long is a SHA-256 checksum?**
64 characters, made of the digits 0 to 9 and the letters a to f.

**Do capital letters matter?**
No. Windows shows capital letters and Linux shows small ones, but it is the same value.

**Does checking a file upload it anywhere?**
Not with our tool. Your browser reads the file on your own device. The commands work without the internet too.

**Can two different files have the same SHA-256?**
In theory yes, in practice nobody has found a pair. That is why it is trusted for this job.

## Sources

- [Microsoft Learn: Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash)
- [Ubuntu: How to verify your Ubuntu download](https://ubuntu.com/tutorials/how-to-verify-ubuntu)
- [NIST: Hash functions](https://csrc.nist.gov/projects/hash-functions)

Written by Md Azizul Islam, Idea Bari. Spotted a mistake? [Tell us](/contact).

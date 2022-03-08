# react-karaoke-player
Run your own karaoke from local mp3 and lyrics files.
This project is tested on MS-Windows 7 and 10 platforms with node js of version 12.9.1 installed. 

# Steps to build and run the project from scratch:
1. clone or donwload source code to a local folder.
2. run git Bash command window inside this folder.
3. run command: 'npm install'.
4. run command: 'npm run build', which will create runtime files under the dist folder. This step is optional.
5. run command: 'npm run dev', which will compile and run a local webserver.
6. Add mp3 and lrc files to the public/audio/mp3 folder.
7. Change to folder public/audio/ and create the index.json file. See folder-placehoder.txt for file format.
8. Create one or more playlist json files corresponding the entries in the index.json.
9. Start a browser window and point to the URL shown in step 5 above. 

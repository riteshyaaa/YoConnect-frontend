import React, { useEffect, useRef, useState } from 'react'
import io from "socket.io-client";
import { Badge, IconButton, TextField } from '@mui/material';
import { Button } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff'
import styles from "../styles/videoComponent.module.css";
import CallEndIcon from '@mui/icons-material/CallEnd'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare'
import ChatIcon from '@mui/icons-material/Chat'
import server from '../environment';

const server_url = server;

var connections = {};

const peerConfigConnections = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
}

export default function VideoMeetComponent() {

    var socketRef = useRef();
    let socketIdRef = useRef();

    let localVideoref = useRef();

    let [videoAvailable, setVideoAvailable] = useState(true);

    let [audioAvailable, setAudioAvailable] = useState(true);

    let [video, setVideo] = useState([]);

    let [audio, setAudio] = useState();

    let [screen, setScreen] = useState();

    let [showModal, setModal] = useState(true);

    let [screenAvailable, setScreenAvailable] = useState();

    let [messages, setMessages] = useState([])

    let [message, setMessage] = useState("");

    let [newMessages, setNewMessages] = useState(3);

    let [askForUsername, setAskForUsername] = useState(true);

    let [username, setUsername] = useState("");

    const videoRef = useRef([])

    let [videos, setVideos] = useState([])

    // TODO
    // if(isChrome() === false) {


    // }
    // useEffect(() => {
    //     socketRef.current = io(server_url);
    //     socketRef.current.on("connect", () => {
    //         console.log("connected to socket server", socketRef.current.id);
    //     });

    //     socketRef.current.on("me", (id) => {
    //         socketIdRef.current = id;
    //     });

    //     socketRef.current.on("newUser", (newUserSocketId) => {
    //         console.log("New user joined: ", newUserSocketId);
    //         setVideos((prevVideos) => [...prevVideos, newUserSocketId]);
    //     });

    //     socketRef.current.on("userDisconnected", (socketId) => {
    //         console.log("User disconnected: ", socketId);
    //         setVideos((prevVideos) => prevVideos.filter(video => video !== socketId));
    //     });

    //     return () => {
    //         socketRef.current.disconnect();
    //     };
    // }, [ ]);

    const getUserMediaSuccess = (stream) => {
        localVideoref.current.srcObject = stream;
    }
  let getUserMedia = () => {
        if ((video && videoAvailable) || (audio && audioAvailable)) {
            navigator.mediaDevices.getUserMedia({ video: video, audio: audio })
                .then(getUserMediaSuccess)
                .then((stream) => { })
                .catch((e) => console.log(e))
        } else {
            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e)}
        }
    }


   useEffect(() => {
       if(video !== undefined && audio !== undefined){
           getUserMedia()
       }
   }, [video, audio,])

    



    const getUserPermission = async() => {
        try {
             const  videoPermission =await  navigator.mediaDevices.getUserMedia({video: true})
       if(videoPermission) {
            setVideoAvailable(true);
        }else{
            setVideoAvailable(false);
        }
            const audioPermission =await  navigator.mediaDevices.getUserMedia({audio: true})
       if(audioPermission) {
            setAudioAvailable(true);
        }else{
            setAudioAvailable(false);
        }

        if(navigator.mediaDevices.getUserMedia){
            setAudioAvailable(true);

        }else{
            setAudioAvailable(false);
        }
        if(videoAvailable || audioAvailable) {
            // Both video and audio are available
            const userStream =  await navigator.mediaDevices.getUserMedia({video: videoAvailable, audio: audioAvailable});
            if(userStream){
                window.localStream = userStream;
                if(localVideoref.current) {
                    localVideoref.current.srcObject = userStream;
                // localVideoref.current.play();

                }
          
            }
        } 
    }catch (error) {
            console.log(error)
        }
      
    }

     useEffect(() => {
        getUserPermission()
    },[])
    
    const getMedia =  () => {
        setVideo(setVideoAvailable);
        setAudio(setAudioAvailable)
        // connnectToSocket()
    }

   const connect = () => {
       setAskForUsername(false);
        getMedia()
   }

    return (
        // <div className={styles.videoMeetContainer}>
        //     <div className={styles.videoContainer}>
        //         {videos.map((video, index) => (
        //             <video
        //                 key={index}
        //                 ref={(el) => (videoRef.current[index] = el)}
        //                 autoPlay
        //                 playsInline
        //                 className={styles.videoElement}
        //             />
        //         ))}
        //     </div>
        //     <div className={styles.controls}>
        //         <IconButton onClick={() => setVideoAvailable(!videoAvailable)}>
        //             {videoAvailable ? <VideocamIcon /> : <VideocamOffIcon />}
        //         </IconButton>
        //         <IconButton onClick={() => setAudioAvailable(!audioAvailable)}>
        //             {audioAvailable ? <MicIcon /> : <MicOffIcon />}
        //         </IconButton>
        //         <IconButton onClick={() => setScreenAvailable(!screenAvailable)}>
        //             {screenAvailable ? <ScreenShareIcon /> : <StopScreenShareIcon />}
        //         </IconButton>
        //         <IconButton>
        //             <ChatIcon />
        //         </IconButton>
        //         <IconButton>
        //             <CallEndIcon />
        //         </IconButton>
        //     </div>
        // </div>

        <div>

            {askForUsername === true ?

                <div>


                    <h2>Enter into Lobby </h2>
                    <TextField id="outlined-basic" label="Username" value={username} onChange={e => setUsername(e.target.value)} variant="outlined" />
                    <Button variant="contained" onClick={connect}>Connect</Button>


                    <div>
                        <video ref={localVideoref} autoPlay muted></video>
                    </div>

                </div> :<><h2>hello {username}</h2></>
                       
            }
                </div>
    );
}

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
    

    //TODO
    const gotMessageFromServer = (message) => {
        console.log("Message from server: ", message);
    }
    //TODO
    let addMessage  = (message) => {
        setMessages((prevMessages) => [...prevMessages, message]);
    }
    const connectToSocketServer = () => {
         socketRef.current = io(server_url, {secure: false});
         socketRef.current.on("signal",gotMessageFromServer);
         socketRef.current.on("connect", () => {
           
            console.log("connected to socket server", socketRef.current.id);
            socketRef.current.emit("join-call", window.location.href);
            socketRef.current =  socketRef.current.id;
            socketRef.current.on("chat-message", addMessage);
            socketRef.current.on("user-left", (id) => {
                setVideos((prevVideos) => prevVideos.filter(video => video.socketIdRef !== id));
            })
            socketRef.current.on("user-joined", (id, clients) => {
                clients.forEach((socketListId) => {
                    connections[socketListId] = new RTCPeerConnection(peerConfigConnections);
                    connections[socketListId].onicecandidate = (event) => {
                        if (event.candidate) {
                            socketRef.current.emit("signal", {
                                type: "ice-candidate",
                                candidate: event.candidate,
                                to: socketListId
                            });
                        }
                    };

                    //update the stream
                     connections[socketListId].onaddstream = (event) => {
                        console.log("BEFORE:", videoRef.current);
                        console.log("FINDING ID: ", socketListId);

                        let videoExists = videoRef.current.find(video => video.socketId === socketListId);

                        if (videoExists) {
                            console.log("FOUND EXISTING");

                            // Update the stream of the existing video
                            setVideos(videos => {
                                const updatedVideos = videos.map(video =>
                                    video.socketId === socketListId ? { ...video, stream: event.stream } : video
                                );
                                videoRef.current = updatedVideos;
                                return updatedVideos;
                            });
                        } else {
                            // Create a new video
                            console.log("CREATING NEW");
                            let newVideo = {
                                socketId: socketListId,
                                stream: event.stream,
                                autoplay: true,
                                playsinline: true
                            };

                            setVideos(videos => {
                                const updatedVideos = [...videos, newVideo];
                                videoRef.current = updatedVideos;
                                return updatedVideos;
                            });
                        }
                    };
                      // Add the local video stream
                    if (window.localStream !== undefined && window.localStream !== null) {
                        connections[socketListId].addStream(window.localStream)
                    } else {
                       //TODO BLACKSILENCE
                    }
                });
                
                if (id === socketIdRef.current) {
                    for (let id2 in connections) {
                        if (id2 === socketIdRef.current) continue

                          try {
                            connections[id2].addStream(window.localStream)
                        } catch (e) { }
                        connections[id2].createOffer().then((description) => {
                            connections[id2].setLocalDescription(description)
                                .then(() => {
                                    socketRef.current.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }))
                                })
                                .catch(e => console.log(e))
                        })

                    }
                }
                });
            });
         };
    

    const getUserMediaSuccess = () => {
        // localVideoref.current.srcObject = stream;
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
        connectToSocketServer()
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
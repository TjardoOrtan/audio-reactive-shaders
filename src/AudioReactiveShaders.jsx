import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, SkipForward, Upload, Volume2, VolumeX } from 'lucide-react';
import * as THREE from 'three';
import { shaderScenes, vertexShader } from './shaders';

const AudioReactiveShaders = () => {
    const canvasRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [currentScene, setCurrentScene] = useState(0);
    const [audioFile, setAudioFile] = useState(null);
    const [fileName, setFileName] = useState('');
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const dataArrayRef = useRef(null);
    const audioSourceRef = useRef(null);
    const audioElementRef = useRef(null);
    const gainNodeRef = useRef(null);

    const scenes = useMemo(() => shaderScenes.map(scene => scene.name), []);

    useEffect(() => {
        let scene, camera, renderer, material, mesh;
        let animationId;

        const initThree = () => {
            const canvas = canvasRef.current;

            scene = new THREE.Scene();
            camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
            camera.position.z = 1;

            renderer = new THREE.WebGLRenderer({
                canvas,
                antialias: true,
                alpha: true
            });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

            const fragmentShader = shaderScenes[currentScene]?.fragmentShader || '';
            if (!fragmentShader) {
                console.error(`No fragment shader found for scene ${currentScene}`);
                return;
            }

            material = new THREE.ShaderMaterial({
                vertexShader,
                fragmentShader,
                uniforms: {
                    time: { value: 0 },
                    audioLow: { value: 0 },
                    audioMid: { value: 0 },
                    audioHigh: { value: 0 }
                }
            });

            const geometry = new THREE.PlaneGeometry(2, 2);
            mesh = new THREE.Mesh(geometry, material);
            scene.add(mesh);

            const handleResize = () => {
                const width = window.innerWidth;
                const height = window.innerHeight;
                renderer.setSize(width, height, false);
                camera.left = -1;
                camera.right = 1;
                camera.top = 1;
                camera.bottom = -1;
                camera.updateProjectionMatrix();
            };

            handleResize();
            window.addEventListener('resize', handleResize);

            const animate = () => {
                animationId = requestAnimationFrame(animate);
                material.uniforms.time.value += 0.016;

                if (analyserRef.current && dataArrayRef.current) {
                    analyserRef.current.getByteFrequencyData(dataArrayRef.current);

                    const bufferLength = dataArrayRef.current.length;
                    const lowEnd = Math.floor(bufferLength * 0.1);
                    const midEnd = Math.floor(bufferLength * 0.4);

                    let lowSum = 0, midSum = 0, highSum = 0;
                    for (let i = 0; i < lowEnd; i++) lowSum += dataArrayRef.current[i];
                    for (let i = lowEnd; i < midEnd; i++) midSum += dataArrayRef.current[i];
                    for (let i = midEnd; i < bufferLength; i++) highSum += dataArrayRef.current[i];

                    material.uniforms.audioLow.value = lowSum / lowEnd / 255;
                    material.uniforms.audioMid.value = midSum / (midEnd - lowEnd) / 255;
                    material.uniforms.audioHigh.value = highSum / (bufferLength - midEnd) / 255;
                }

                renderer.render(scene, camera);
            };

            animate();

            return () => {
                window.removeEventListener('resize', handleResize);
                cancelAnimationFrame(animationId);
                renderer.dispose();
                geometry.dispose();
                material.dispose();
            };
        };

        const cleanup = initThree();
        return cleanup;
    }, [currentScene]);

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (file && file.type.startsWith('audio/')) {
            setAudioFile(file);
            setFileName(file.name);
            setIsPlaying(false);

            if (audioElementRef.current) {
                audioElementRef.current.pause();
                audioElementRef.current.src = '';
            }
        } else {
            alert('Please upload a valid audio file (MP3, WAV, etc.)');
        }
    };

    const captureSystemAudio = async () => {
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });

            const videoTrack = stream.getVideoTracks()[0];
            if (videoTrack) videoTrack.stop();

            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
                analyserRef.current = audioContextRef.current.createAnalyser();
                analyserRef.current.fftSize = 256;

                const bufferLength = analyserRef.current.frequencyBinCount;
                dataArrayRef.current = new Uint8Array(bufferLength);

                gainNodeRef.current = audioContextRef.current.createGain();
                gainNodeRef.current.gain.setValueAtTime(0.5, audioContextRef.current.currentTime);
            }

            const source = audioContextRef.current.createMediaStreamSource(stream);
            source.connect(analyserRef.current);

            setAudioFile({ type: 'system' });
            setFileName('System Audio');
            setIsPlaying(true);

            if (audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume();
            }

            alert('System audio capture started! Play audio in another tab to visualize it.');
        } catch (err) {
            console.error('Error capturing system audio:', err);
            alert('Could not capture system audio. Make sure to select "Share audio" when prompted.');
        }
    };

    const initAudio = () => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
            analyserRef.current = audioContextRef.current.createAnalyser();
            analyserRef.current.fftSize = 256;

            const bufferLength = analyserRef.current.frequencyBinCount;
            dataArrayRef.current = new Uint8Array(bufferLength);

            gainNodeRef.current = audioContextRef.current.createGain();
            gainNodeRef.current.gain.setValueAtTime(0.5, audioContextRef.current.currentTime);
        }

        if (audioFile && !audioElementRef.current) {
            const audio = new Audio();
            audio.src = URL.createObjectURL(audioFile);
            audio.loop = true;
            audio.crossOrigin = "anonymous";
            audioElementRef.current = audio;

            if (!audioSourceRef.current) {
                audioSourceRef.current = audioContextRef.current.createMediaElementSource(audio);
                audioSourceRef.current.connect(gainNodeRef.current);
                gainNodeRef.current.connect(analyserRef.current);
                analyserRef.current.connect(audioContextRef.current.destination);
            }
        }
    };

    const togglePlay = () => {
        if (!audioFile) {
            alert('Please upload an audio file or capture system audio first!');
            return;
        }

        if (audioFile.type === 'system') return;

        if (!isPlaying) {
            initAudio();
            if (audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume();
            }
            audioElementRef.current.play();
        } else {
            audioElementRef.current.pause();
        }
        setIsPlaying(!isPlaying);
    };

    const toggleMute = () => {
        if (gainNodeRef.current) {
            if (isMuted) {
                gainNodeRef.current.gain.setValueAtTime(0.5, audioContextRef.current.currentTime);
            } else {
                gainNodeRef.current.gain.setValueAtTime(0, audioContextRef.current.currentTime);
            }
            setIsMuted(!isMuted);
        }
    };

    const goFullscreen = () => {
        const canvas = canvasRef.current;
        if (canvas.requestFullscreen) canvas.requestFullscreen();
        else if (canvas.webkitRequestFullscreen) canvas.webkitRequestFullscreen();
    };

    const nextScene = () => setCurrentScene(prev => (prev + 1) % scenes.length);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight') {
                setCurrentScene(prev => (prev + 1) % scenes.length);
            } else if (e.key === 'ArrowLeft') {
                setCurrentScene(prev => (prev - 1 + scenes.length) % scenes.length);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [scenes.length]);


    return (
        <div className="w-full h-screen bg-black overflow-hidden relative">
            {/* Shader Canvas */}
            <canvas
                ref={canvasRef}
                className="fixed top-0 left-0 w-screen h-screen"
                style={{ display: 'block', zIndex: 0 }}
            />

            {/* Overlay: Scene info */}
            <div className="absolute top-4 left-4 bg-black bg-opacity-70 px-4 py-2 rounded-lg z-10">
                <h2 className="text-white font-bold text-lg">{scenes[currentScene]}</h2>
                {fileName && <p className="text-gray-400 text-sm mt-1">🎵 {fileName}</p>}
            </div>

            {/* Fullscreen button */}
            <button
                onClick={goFullscreen}
                className="absolute top-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg z-10"
            >
                Fullscreen
            </button>

            {/* Control bar (stays visible) */}
            <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/90 via-black/70 to-transparent p-6 z-10">
                <div className="max-w-md mx-auto flex flex-col gap-4">
                    <div className="flex items-center justify-center gap-4">
                        <label className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full transition-colors cursor-pointer flex items-center gap-2">
                            <Upload size={20} />
                            <span>Upload MP3</span>
                            <input
                                type="file"
                                accept="audio/*"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </label>

                        <button
                            onClick={captureSystemAudio}
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-full transition-colors flex items-center gap-2"
                        >
                            <Volume2 size={20} />
                            <span>Capture Audio</span>
                        </button>
                    </div>

                    <div className="flex items-center justify-center gap-4">
                        <button
                            onClick={togglePlay}
                            disabled={!audioFile}
                            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white p-4 rounded-full transition-colors"
                        >
                            {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                        </button>

                        <button
                            onClick={toggleMute}
                            disabled={!audioFile}
                            className="bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed text-white p-4 rounded-full transition-colors"
                        >
                            {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                        </button>

                        <button
                            onClick={nextScene}
                            className="bg-gray-700 hover:bg-gray-600 text-white p-4 rounded-full transition-colors"
                        >
                            <SkipForward size={24} />
                        </button>
                    </div>

                    <p className="text-gray-400 text-center mt-2 text-sm">
                        {audioFile
                            ? 'Click play to start the visualization. Use skip to change scenes.'
                            : 'Upload an MP3 file to begin'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AudioReactiveShaders;

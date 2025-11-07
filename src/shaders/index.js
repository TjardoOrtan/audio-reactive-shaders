// This file automatically imports all shader scenes from the scenes directory
// and exports them as an array of { name, fragmentShader } objects

// This is a dynamic import that will include all .js files in the scenes directory
const shaderModules = import.meta.glob('./scenes/*.js', { eager: true });

export const shaderScenes = Object.values(shaderModules).map(module => ({
  name: module.name,
  fragmentShader: module.fragmentShader
}));

// Export the vertex shader that's common to all scenes
export const vertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  
  void main() {
    vUv = uv;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

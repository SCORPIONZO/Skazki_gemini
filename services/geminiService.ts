import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { StoryParams } from "../types";

// Helper to decode Base64 string to Uint8Array
const decodeBase64 = (base64: string): Uint8Array => {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// Helper to create AudioBuffer from raw PCM data
const createAudioBufferFromPCM = (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): AudioBuffer => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
};

// Helper to convert AudioBuffer to Blob URL for playback
const bufferToWave = (abuffer: AudioBuffer, len: number) => {
  let numOfChan = abuffer.numberOfChannels,
    length = len * numOfChan * 2 + 44,
    buffer = new ArrayBuffer(length),
    view = new DataView(buffer),
    channels = [],
    i,
    sample,
    offset = 0,
    pos = 0;

  // write WAVE header
  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8); // file length - 8
  setUint32(0x45564157); // "WAVE"

  setUint32(0x20746d66); // "fmt " chunk
  setUint32(16); // length = 16
  setUint16(1); // PCM (uncompressed)
  setUint16(numOfChan);
  setUint32(abuffer.sampleRate);
  setUint32(abuffer.sampleRate * 2 * numOfChan); // avg. bytes/sec
  setUint16(numOfChan * 2); // block-align
  setUint16(16); // 16-bit (hardcoded in this demo)

  setUint32(0x61746164); // "data" - chunk
  setUint32(length - pos - 4); // chunk length

  // write interleaved data
  for (i = 0; i < abuffer.numberOfChannels; i++)
    channels.push(abuffer.getChannelData(i));

  while (pos < len) {
    for (i = 0; i < numOfChan; i++) {
      // interleave channels
      sample = Math.max(-1, Math.min(1, channels[i][pos])); // clamp
      sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0; // scale to 16-bit signed int
      view.setInt16(44 + offset, sample, true);
      offset += 2;
    }
    pos++;
  }

  return new Blob([buffer], { type: "audio/wav" });

  function setUint16(data: number) {
    view.setUint16(pos, data, true);
    pos += 2;
  }

  function setUint32(data: number) {
    view.setUint32(pos, data, true);
    pos += 4;
  }
};

// Helper to extract image from response
const extractImage = (response: GenerateContentResponse): string | undefined => {
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }
  return undefined;
};

export const generateStoryText = async (params: StoryParams): Promise<{ title: string; content: string }> => {
  // Always create new instance to get fresh key if needed
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Using gemini-3-pro-preview for maximal creativity and realism in writing
  const prompt = `
    Ты - элитный детский писатель.
    Напиши короткую, но невероятно атмосферную и реалистичную сказку.
    
    ПАРАМЕТРЫ:
    - Герой: ${params.heroName} (${params.heroType}).
    - Тема: ${params.theme}.
    - Возраст: ${params.ageGroup}.
    - Мораль: ${params.moral || 'Добро побеждает'}.
    
    СТИЛЬ:
    Кинематографичный, глубокий, с детальными описаниями звуков, запахов и света. Сказка должна ощущаться как фильм.
    
    ФОРМАТ JSON:
    {
      "title": "Название",
      "content": "Текст (Markdown)..."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (e) {
    console.warn("Primary text generation failed, attempting fallback", e);
    try {
        // Fallback to flash if pro fails
        const aiFallback = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await aiFallback.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        return JSON.parse(response.text || "{}");
    } catch (fallbackError) {
        console.error("Text generation completely failed", fallbackError);
        return { title: "Ошибка связи", content: "Звезды не сошлись. Попробуйте еще раз." };
    }
  }
};

const getAgeStyle = (age: string): string => {
  switch(age) {
    case '3-5':
      return 'Cute, soft, whimsical, bright but gentle pastel colors. Style of high-quality 3D animation for toddlers (like Winnie the Pooh or Paw Patrol). Rounded shapes, friendly atmosphere.';
    case '6-8':
      return 'Vibrant, adventurous, energetic. Style of modern Disney/Pixar movies. Expressive characters, rich colors, magical lighting.';
    case '9-12':
      return 'Epic, cinematic, slightly more realistic and detailed. Fantasy concept art style, dramatic lighting, deep atmosphere, 8k resolution.';
    default:
      return 'Cinematic, magical, high quality 3D render.';
  }
};

export const generateStoryImage = async (params: StoryParams): Promise<string | undefined> => {
  // Always create new instance to get fresh key if needed
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const ageStyle = getAgeStyle(params.ageGroup);

  // Optimized for parallel execution: doesn't depend on generated story text, uses Params directly.
  const prompt = `
    Cinematic masterpiece shot of a ${params.heroType} named ${params.heroName} in a magical ${params.theme} setting.
    
    DETAILS:
    - Target Audience Age: ${params.ageGroup} years old.
    - Style Description: ${ageStyle}
    - Lighting: Volumetric god rays, golden hour, cinematic bokeh, rim lighting.
    - Quality: Unreal Engine 5 render, 8k resolution, ray tracing, high fidelity, highly detailed texture.
    - Composition: Wide cinematic shot (16:9), center frame, shallow depth of field.
    - Vibe: Magical, wondrous, highly detailed background.
    - NO TEXT, NO WATERMARKS.
  `;

  try {
    // Attempt High-Quality 4K Generation first
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          imageSize: "4K", // Explicitly requesting 4K
          aspectRatio: "16:9" // Cinematic aspect ratio
        }
      }
    });
    
    return extractImage(response);
  } catch (e) {
    console.warn("High-quality image generation failed (likely 403 Permission or Quota), falling back to standard model.", e);
    
    // Fallback to Standard Model (gemini-2.5-flash-image)
    // This model is faster and generally available, but doesn't support 4K config.
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
              parts: [{ text: prompt }]
            },
            config: {
              imageConfig: {
                aspectRatio: "16:9"
                // imageSize is NOT supported on flash-image
              }
            }
        });
        return extractImage(response);
    } catch (fallbackError) {
        console.error("Fallback image generation failed", fallbackError);
        return undefined;
    }
  }
};

export const generateStoryAudio = async (text: string): Promise<string | undefined> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Truncate slightly to ensure speed, though 2000 chars is usually safe
  const spokenText = text.length > 1500 ? text.substring(0, 1500) + "... (конец)" : text;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{ parts: [{ text: spokenText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, // Warm, storytelling voice
            },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio) {
      const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextCtor({sampleRate: 24000});
      
      try {
        const pcmBytes = decodeBase64(base64Audio);
        const audioBuffer = createAudioBufferFromPCM(pcmBytes, audioContext);
        
        const blob = bufferToWave(audioBuffer, audioBuffer.length);
        return URL.createObjectURL(blob);
      } finally {
        await audioContext.close();
      }
    }
    return undefined;

  } catch (e) {
    console.error("Audio generation failed", e);
    return undefined;
  }
};
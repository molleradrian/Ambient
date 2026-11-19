import { Router, Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

const router = Router();

let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || "";
  if (!apiKey) return null;
  if (!aiClient) {
    try {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'ambient-gratial-nexus',
          },
        },
      });
    } catch {
      return null;
    }
  }
  return aiClient;
}

// Broad domain fallback knowledge generator for reliable offline/quota resilience
function generateFallbackKnowledge(prompt: string, context?: string): { text: string; prompts: string[]; sources: Array<{ title: string; url: string }> } {
  const clean = prompt.replace(/[^\w\s-]/g, '').trim() || 'Ambient Cybernetic Systems';
  const lower = clean.toLowerCase();

  let subtopicA = 'Subsystem Interoperability';
  let subtopicB = 'Feedback Loops & Telemetry';
  let subtopicC = 'Resilience & Redundancy';
  let subtopicD = 'Scalable Orchestration';

  if (lower.includes('suno') || lower.includes('music') || lower.includes('audio') || lower.includes('sound') || lower.includes('liquid') || lower.includes('resonance')) {
    subtopicA = 'Algorithmic Harmonic Synthesis';
    subtopicB = 'Stem Decomposition Matrix';
    subtopicC = 'Dynamic Spatial Panning';
    subtopicD = 'Emergence of One Acoustic Lattice';
  } else if (lower.includes('festival') || lower.includes('photo') || lower.includes('visual') || lower.includes('vj') || lower.includes('ambient')) {
    subtopicA = 'Dynamic VJ Frame Projection';
    subtopicB = 'Chroma-Reactive Telemetry';
    subtopicC = 'Generative Scene Morphing';
    subtopicD = 'Spatial Memory Graphing';
  } else if (lower.includes('matter') || lower.includes('thread') || lower.includes('protocol') || lower.includes('zigbee') || lower.includes('iot')) {
    subtopicA = 'Border Router Topology';
    subtopicB = 'IPv6 Mesh Networking';
    subtopicC = 'Local Commissioning';
    subtopicD = 'Multi-Admin Ecosystems';
  } else if (lower.includes('security') || lower.includes('privacy') || lower.includes('crypto') || lower.includes('lock')) {
    subtopicA = 'Zero-Trust Verification';
    subtopicB = 'Hardware Security Modules';
    subtopicC = 'End-to-End Encryption';
    subtopicD = 'Threat Surface Modeling';
  } else if (lower.includes('energy') || lower.includes('power') || lower.includes('solar') || lower.includes('grid') || lower.includes('battery')) {
    subtopicA = 'Dynamic Load Balancing';
    subtopicB = 'Peak Shaving Strategies';
    subtopicC = 'Bidirectional Inverters';
    subtopicD = 'Thermal Storage Coupling';
  } else if (lower.includes('neural') || lower.includes('ai') || lower.includes('model') || lower.includes('llm') || lower.includes('agent')) {
    subtopicA = 'Latent Space Navigation';
    subtopicB = 'Sparse Attention Heads';
    subtopicC = 'Alignment & Safety Boundaries';
    subtopicD = 'Edge Inference Acceleration';
  } else if (lower.includes('quantum') || lower.includes('qubit') || lower.includes('physics')) {
    subtopicA = 'Quantum Coherence Limits';
    subtopicB = 'Fault-Tolerant Error Correction';
    subtopicC = 'Superconducting Circuits';
    subtopicD = 'Variational Algorithms';
  }

  const contextPhrase = context ? ` Within the context of **${context}**, it` : ` It`;

  return {
    text: `**${clean}** serves as an operational vector inside Ambient OS.${contextPhrase} establishes a dynamic cybernetic nexus bridging conceptual models with real-time execution.\n\nKey systemic dynamics rely on [${subtopicA}](${subtopicA}) and [${subtopicB}](${subtopicB}) to sustain high-fidelity feedback and adapt to environmental variability without single-point degradation.\n\nFurthermore, state-of-the-art developments integrate [${subtopicC}](${subtopicC}) alongside [${subtopicD}](${subtopicD}) to ensure self-governing equilibrium, robust reliability, and sustainable scalability across spatial networks.`,
    prompts: [
      `Architectural Integration for ${clean}`,
      `Critical Failure Modes in ${clean}`,
      `Future Breakthroughs in ${clean}`
    ],
    sources: [
      { title: `${clean} Technical Documentation`, url: `https://www.google.com/search?q=${encodeURIComponent(clean + ' architecture specification')}` },
      { title: `${clean} Academic & Industry Research`, url: `https://www.google.com/search?q=${encodeURIComponent(clean + ' research paper survey')}` }
    ]
  };
}

// Robust text generation with gemini models and Google Search grounding tool
async function generateTextWithGrounding(
  prompt: string,
  mode?: string,
  context?: string
): Promise<{ text: string; prompts: string[]; sources: Array<{ title: string; url: string }> }> {
  const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];

  let modeInstruction = "Provide authoritative, engaging, and structured technical knowledge.";
  if (mode === 'deep-dive') {
    modeInstruction = "Deliver an exhaustive, granular engineering deep-dive detailing low-level mechanisms, protocols, and exact specifications.";
  } else if (mode === 'contrast') {
    modeInstruction = "Present a comparative analysis highlighting trade-offs, advantages, disadvantages, and alternative approaches.";
  } else if (mode === 'practical') {
    modeInstruction = "Focus on real-world practical implementations, deployment patterns, troubleshooting, and direct use cases.";
  }

  const systemInstruction =
    "You are Gratial Spatial Matrix, an infinite spatial knowledge engine embedded in Ambient OS. Respond to the user's query by generating structured AI content in JSON format. " +
    `${modeInstruction} ` +
    (context ? `Note that this concept branches directly from the parent context: "${context}". Explicitly bridge this connection. ` : "") +
    "The output JSON must contain: " +
    "'text': 2 to 3 engaging, insightful, and informative paragraphs detailing the topic with accurate up-to-date facts. Highlight key dynamics, mechanisms, standards, architectures, and practical implications. " +
    "CRITICAL REQUIREMENT: You MUST wrap 2 to 4 key concepts or interesting terms in your text as markdown links using the exact format `[Topic Name](Topic Name)`, so users can click them to branch off and explore that topic further on the spatial canvas! " +
    "'prompts': an array of exactly 3 distinct string items containing high-yield follow-up questions, sub-topics, or deep-dive vectors. Keep the tone authoritative, clear, and modern.";

  const ai = getAi();
  if (!ai) {
    return generateFallbackKnowledge(prompt, context);
  }

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              prompts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["text", "prompts"],
          },
        },
      });

      let rawText = response.text || "";
      rawText = rawText.replace(/```(json)?/gi, '').trim();

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources: Array<{ title: string; url: string }> = [];
      for (const chunk of groundingChunks) {
        if (chunk.web?.uri && chunk.web?.title) {
          sources.push({ title: chunk.web.title, url: chunk.web.uri });
        }
      }

      if (rawText) {
        const parsed = JSON.parse(rawText);
        if (parsed && parsed.text && Array.isArray(parsed.prompts) && parsed.prompts.length > 0) {
          return {
            text: parsed.text,
            prompts: parsed.prompts.slice(0, 3),
            sources: sources.slice(0, 4)
          };
        }
      }
    } catch (err: any) {
      // cascade gracefully
    }
  }

  // Fallback
  return generateFallbackKnowledge(prompt, context);
}

// Generate cross-domain bridge synthesis between two connected nodes
async function generateBridgeSynthesis(
  topicA: string,
  topicB: string
): Promise<{ text: string; prompts: string[]; sources: Array<{ title: string; url: string }> }> {
  const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
  const prompt = `Synthesize the direct connection, cross-domain synergies, friction points, and emergent innovations between "${topicA}" and "${topicB}".`;
  const systemInstruction =
    "You are Gratial Spatial Matrix's cross-domain conceptual synthesizer. Your job is to construct a conceptual bridge between two ideas. " +
    "Produce JSON format with: " +
    "'text': 2 to 3 paragraphs exploring where these two paradigms meet, unexpected synergies, joint architectures, and future breakthroughs at their intersection. " +
    "CRITICAL REQUIREMENT: Wrap 2 to 4 key terms as markdown links in format `[Topic Name](Topic Name)` for further canvas branching. " +
    "'prompts': array of 3 follow-up exploratory angles.";

  const ai = getAi();
  if (!ai) {
    return generateFallbackKnowledge(prompt, context);
  }
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              prompts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["text", "prompts"],
          },
        },
      });

      let rawText = (response.text || "").replace(/```(json)?/gi, '').trim();
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources: Array<{ title: string; url: string }> = [];
      for (const chunk of groundingChunks) {
        if (chunk.web?.uri && chunk.web?.title) {
          sources.push({ title: chunk.web.title, url: chunk.web.uri });
        }
      }

      if (rawText) {
        const parsed = JSON.parse(rawText);
        if (parsed && parsed.text && Array.isArray(parsed.prompts)) {
          return {
            text: parsed.text,
            prompts: parsed.prompts.slice(0, 3),
            sources: sources.slice(0, 4)
          };
        }
      }
    } catch (err: any) {
      // cascade gracefully
    }
  }

  return {
    text: `The intersection of **${topicA}** and **${topicB}** establishes a high-leverage nexus in Ambient OS. By uniting the core principles of [${topicA}](${topicA}) with [${topicB}](${topicB}), modern architectures synthesize novel feedback loops and reduce systemic latency.\n\nKey integration vectors hinge on [Shared Telemetry Fabric](Shared Telemetry Fabric) and [Cross-Domain Orchestration](Cross-Domain Orchestration). This convergence enables adaptive orchestration where both domains inform and strengthen the overarching ecosystem.`,
    prompts: [
      `Unified Architecture for ${topicA} + ${topicB}`,
      `Security & Latency Constraints in ${topicA} & ${topicB}`,
      `Next-Gen Convergence of ${topicA} and ${topicB}`
    ],
    sources: [
      { title: `${topicA} & ${topicB} Synthesis`, url: `https://www.google.com/search?q=${encodeURIComponent(topicA + ' ' + topicB + ' integration')}` }
    ]
  };
}

// Generate image safely
async function generateImageSafely(prompt: string): Promise<string | null> {
  const ai = getAi();
  if (!ai) {
    return generateFallbackKnowledge(prompt, context);
  }
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: `Editorial clean modern cybernetic concept photograph illustrating ${prompt}, cyberpunk neon cyan and amber accent, minimalist high-tech aesthetic, studio lighting, sharp detail, no text`,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '4:3',
      },
    });

    const base64 = response?.generatedImages?.[0]?.image?.imageBytes;
    if (base64) {
      return `data:image/jpeg;base64,${base64}`;
    }
  } catch (err: any) {
    // Graceful fallback
  }
  return null;
}

// Routes
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { prompt, mode, context } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt is required' });
    }
    const result = await generateTextWithGrounding(prompt, mode, context);
    res.json(result);
  } catch (error: any) {
    const fallback = generateFallbackKnowledge(req.body?.prompt || 'Ambient Architecture', req.body?.context);
    res.json(fallback);
  }
});

router.post('/bridge-synthesis', async (req: Request, res: Response) => {
  try {
    const { topicA, topicB } = req.body;
    if (!topicA || !topicB) {
      return res.status(400).json({ error: 'Both topicA and topicB are required' });
    }
    const result = await generateBridgeSynthesis(topicA, topicB);
    res.json(result);
  } catch (error: any) {
    res.json({
      text: `Convergence analysis between **${req.body?.topicA || 'Topic A'}** and **${req.body?.topicB || 'Topic B'}** reveals high modular cohesion. Both domains benefit from reciprocal data exchange and unified scheduling protocols.`,
      prompts: ['Unified Protocol Design', 'Real-Time Telemetry', 'Next-Gen Architecture'],
      sources: []
    });
  }
});

router.post('/generate-image', async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.json({ imageUrl: null });
    }
    const imageUrl = await generateImageSafely(prompt);
    res.json({ imageUrl });
  } catch (error: any) {
    res.json({ imageUrl: null });
  }
});

router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'gratial-spatial-matrix' });
});

export default router;

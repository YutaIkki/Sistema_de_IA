import fs from "fs";
import path from "path";
import OpenAI from "openai";

class AudioTranscriptionService {
  public async transcribe(filename: string, apiKey: string): Promise<string | null> {
    if (!apiKey || apiKey.trim() === "") {
      return null;
    }
    
    try {
      const openai = new OpenAI({ apiKey });
      
      // O WhaTicket salva midias na pasta public da raiz
      const publicFolder = path.resolve(__dirname, "..", "..", "..", "public");
      const filePath = path.join(publicFolder, filename);

      if (!fs.existsSync(filePath)) {
        console.error("AudioTranscriptionService: Arquivo não encontrado", filePath);
        return null;
      }

      const response = await openai.audio.transcriptions.create({
        file: fs.createReadStream(filePath),
        model: "whisper-1",
        language: "pt"
      });

      return response.text;
    } catch (error) {
      console.error("Erro na transcrição de áudio via Whisper:", error);
      return null;
    }
  }
}

export default new AudioTranscriptionService();

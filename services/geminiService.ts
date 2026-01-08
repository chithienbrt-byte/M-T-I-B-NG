
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { InvestigationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Phân tích hình ảnh người dựa trên dữ liệu tải lên và thông tin mô tả bổ sung.
 */
export const analyzePerson = async (base64Image: string, additionalInfo?: string): Promise<InvestigationResult> => {
  const modelName = 'gemini-3-pro-preview';
  
  const prompt = `
    NHIỆM VỤ: Phân tích và đối soát thông tin hình ảnh người (trích xuất từ ảnh chụp hoặc video ngắn) dựa trên các nguồn dữ liệu công khai.
    
    THÔNG TIN ĐẦU VÀO:
    1. Hình ảnh người cần phân tích.
    2. Thông tin mô tả bổ sung: "${additionalInfo || 'Không có mô tả thêm'}"
    
    YÊU CẦU CHI TIẾT:
    1. Sử dụng Google Search để tìm kiếm các thông tin liên quan đến người này trên mạng xã hội, diễn đàn, báo chí hoặc các nguồn công khai khác.
    2. Xác định: Thông tin danh tính khả thi, Khoảng tuổi, Giới tính, Các đặc điểm nhận dạng sinh trắc học (vết sẹo, hình xăm, trang phục, phụ kiện).
    3. TRÌNH BÀY KẾT QUẢ VỚI NGÔN NGỮ TRUNG LẬP, không gán ghép người trong ảnh là tội phạm hay đối tượng nguy hiểm khi chưa có căn cứ.
    4. Trình bày tóm tắt kết quả dưới dạng báo cáo phân tích chuyên nghiệp.
    5. TRẢ VỀ KẾT QUẢ HOÀN TOÀN BẰNG TIẾNG VIỆT trong cấu trúc JSON.
  `;

  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64Image.split(',')[1] || base64Image,
    },
  };

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: modelName,
    contents: { parts: [imagePart, { text: prompt }] },
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          identity: { type: Type.STRING, description: "Tên hoặc danh tính khả nghi của người trong ảnh" },
          confidence: { type: Type.NUMBER, description: "Độ tin cậy từ 0-100" },
          summary: { type: Type.STRING, description: "Tóm tắt kết quả phân tích thông tin" },
          socialMediaProfiles: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                platform: { type: Type.STRING },
                url: { type: Type.STRING },
                handle: { type: Type.STRING }
              }
            }
          },
          visualAttributes: {
            type: Type.OBJECT,
            properties: {
              ageRange: { type: Type.STRING },
              gender: { type: Type.STRING },
              distinguishingFeatures: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        },
        required: ["confidence", "summary"]
      }
    },
  });

  const rawJson = response.text || "{}";
  const parsedData = JSON.parse(rawJson);
  
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources = groundingChunks.map((chunk: any) => ({
    title: chunk.web?.title || "Nguồn dữ liệu web",
    uri: chunk.web?.uri || ""
  })).filter((s: any) => s.uri !== "");

  return {
    ...parsedData,
    groundingSources: sources
  };
};

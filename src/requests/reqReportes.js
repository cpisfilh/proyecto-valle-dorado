import axiosInstance from "./axiosConfig";

export async function getPrediosByCliente(clienteId) {
  try {
    const response = await axiosInstance.get(`/cliente/${clienteId}/predios`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || error.message);
  }
}

export async function downloadReporteGeneral(data) {
  try {
    const response = await axiosInstance.post("/reporte/lotes", data, {
      responseType: "blob",
    });

    return response;
  } catch (error) {
    const responseData = error.response?.data;

    if (responseData instanceof Blob) {
      try {
        const text = await responseData.text();
        const parsed = JSON.parse(text);
        throw new Error(parsed.error || "No se pudo generar el reporte.");
      } catch (parseError) {
        if (parseError instanceof SyntaxError) {
          throw new Error("No se pudo generar el reporte.");
        }
        throw parseError;
      }
    }

    throw new Error(responseData?.error || error.message);
  }
}

export async function downloadReporteIndividual(data) {
  try {
    const response = await axiosInstance.post("/reporte/individual", data, {
      responseType: "blob",
    });

    return response;
  } catch (error) {
    const responseData = error.response?.data;

    if (responseData instanceof Blob) {
      try {
        const text = await responseData.text();
        const parsed = JSON.parse(text);
        throw new Error(parsed.error || "No se pudo generar el reporte.");
      } catch (parseError) {
        if (parseError instanceof SyntaxError) {
          throw new Error("No se pudo generar el reporte.");
        }
        throw parseError;
      }
    }

    throw new Error(responseData?.error || error.message);
  }
}

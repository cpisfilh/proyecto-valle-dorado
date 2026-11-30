import { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Spinner,
  Typography,
} from "@material-tailwind/react";
import Swal from "sweetalert2";
import { saveAs } from "file-saver";
import { downloadReporteGeneral } from "@/requests/reqReportes";

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

export function GeneralReport() {
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [generating, setGenerating] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!fechaInicio || !fechaFin) {
      Swal.fire({
        icon: "warning",
        text: "Complete el rango de fechas del reporte.",
      });
      return;
    }

    if (fechaInicio > fechaFin) {
      Swal.fire({
        icon: "warning",
        text: "La fecha inicial no puede ser posterior a la fecha final.",
      });
      return;
    }

    setGenerating(true);
    try {
      const response = await downloadReporteGeneral({
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
      });

      const file = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      saveAs(file, `reporte-general-${fechaInicio}-${fechaFin}.xlsx`);

      Swal.fire({
        icon: "success",
        text: "Reporte general generado correctamente.",
        customClass: {
          confirmButton: "bg-green-500 text-white rounded hover:bg-green-600",
        },
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        text: error.message || "No se pudo generar el reporte.",
        customClass: {
          confirmButton: "bg-red-500 text-white rounded hover:bg-red-600",
        },
      });
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="mx-auto my-20 flex max-w-screen-lg flex-col gap-8">
      <Card>
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6">
          <Typography variant="h5" color="white" className="text-center">
            Reporte general
          </Typography>
        </CardHeader>

        <CardBody>
          <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-2">
            <Input
              label="Fecha inicial"
              type="date"
              value={fechaInicio}
              max={fechaFin || getToday()}
              onChange={(event) => setFechaInicio(event.target.value)}
              disabled={generating}
              required
            />

            <Input
              label="Fecha final"
              type="date"
              value={fechaFin}
              min={fechaInicio}
              max={getToday()}
              onChange={(event) => setFechaFin(event.target.value)}
              disabled={generating}
              required
            />

            <div className="flex justify-end md:col-span-2">
              <Button
                type="submit"
                color="green"
                disabled={generating}
                className="flex items-center gap-2"
              >
                {generating && <Spinner className="h-4 w-4" />}
                {generating ? "Generando..." : "Generar reporte"}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

export default GeneralReport;

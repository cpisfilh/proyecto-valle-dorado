import { useEffect, useState } from "react";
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
import Select from "react-select";
import { getClientes } from "@/requests/reqClientes";
import {
  downloadReporteIndividual,
  getPrediosByCliente,
} from "@/requests/reqReportes";

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

export function IndividualReport() {
  const [clientes, setClientes] = useState([]);
  const [predios, setPredios] = useState([]);
  const [clienteId, setClienteId] = useState("");
  const [predioId, setPredioId] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [loadingClientes, setLoadingClientes] = useState(true);
  const [loadingPredios, setLoadingPredios] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    async function loadClientes() {
      try {
        const response = await getClientes();
        setClientes(response.data || []);
      } catch (error) {
        Swal.fire({
          icon: "error",
          text: error.message || "No se pudieron cargar los clientes.",
        });
      } finally {
        setLoadingClientes(false);
      }
    }

    loadClientes();
  }, []);

  async function handleClienteChange(selectedCliente) {
    const selectedClienteId = selectedCliente?.value || "";
    setClienteId(selectedClienteId);
    setPredioId("");
    setPredios([]);

    if (!selectedClienteId) return;

    setLoadingPredios(true);
    try {
      const response = await getPrediosByCliente(selectedClienteId);
      setPredios(response.data || []);
    } catch (error) {
      Swal.fire({
        icon: "error",
        text: error.message || "No se pudieron cargar los predios.",
      });
    } finally {
      setLoadingPredios(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!clienteId || !predioId || !fechaInicio || !fechaFin) {
      Swal.fire({
        icon: "warning",
        text: "Complete todos los campos del reporte.",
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
      const response = await downloadReporteIndividual({
        cliente_id: Number(clienteId),
        predio_id: Number(predioId),
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
      });

      const cliente = clientes.find((item) => String(item.id) === clienteId);
      const dni = cliente?.dni || clienteId;
      const file = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      saveAs(
        file,
        `reporte-individual-${dni}-${fechaInicio}-${fechaFin}.xlsx`,
      );

      Swal.fire({
        icon: "success",
        text: "Reporte generado correctamente.",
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
            Reporte individual
          </Typography>
        </CardHeader>

        <CardBody>
          <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-2">
            <div>
              <label
                htmlFor="cliente"
                className="mb-2 block text-sm font-bold text-blue-gray-700"
              >
                Cliente
              </label>
              <Select
                inputId="cliente"
                value={
                  clientes
                    .map((cliente) => ({
                      value: String(cliente.id),
                      label: `${cliente.dni} - ${cliente.nombres} ${cliente.apellidos}`,
                    }))
                    .find((option) => option.value === clienteId) || null
                }
                options={clientes.map((cliente) => ({
                  value: String(cliente.id),
                  label: `${cliente.dni} - ${cliente.nombres} ${cliente.apellidos}`,
                }))}
                onChange={handleClienteChange}
                isDisabled={loadingClientes || generating}
                isLoading={loadingClientes}
                isClearable
                isSearchable
                placeholder={
                  loadingClientes ? "Cargando clientes..." : "Seleccione un cliente"
                }
                noOptionsMessage={() => "No se encontraron clientes"}
                className="text-sm"
                styles={{
                  control: (base, state) => ({
                    ...base,
                    minHeight: "46px",
                    borderColor: state.isFocused ? "#3b82f6" : "#cbd5e1",
                    boxShadow: state.isFocused ? "0 0 0 1px #3b82f6" : "none",
                    "&:hover": { borderColor: "#94a3b8" },
                  }),
                  menu: (base) => ({ ...base, zIndex: 20 }),
                }}
              />
            </div>

            <div>
              <label
                htmlFor="predio"
                className="mb-2 block text-sm font-bold text-blue-gray-700"
              >
                Predio
              </label>
              <select
                id="predio"
                value={predioId}
                onChange={(event) => setPredioId(event.target.value)}
                disabled={!clienteId || loadingPredios || generating}
                className="w-full rounded-md border border-blue-gray-200 bg-white px-3 py-3 text-sm text-blue-gray-700 outline-none focus:border-blue-500"
              >
                <option value="">
                  {loadingPredios ? "Cargando predios..." : "Seleccione un predio"}
                </option>
                {predios.map((predio) => (
                  <option key={predio.id} value={predio.id}>
                    {predio.label || `Manzana ${predio.manzana} - Lote ${predio.lote}`}
                  </option>
                ))}
              </select>
            </div>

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
                disabled={generating || loadingClientes || loadingPredios}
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

export default IndividualReport;

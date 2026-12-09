import { company } from "../../../shared/company";

// Standard wording is hard to read on the old printout. Check it against your real BL form.
const CLAUSE =
  "The goods and materials are accepted and dealt with subject to the Standard Conditions printed overleaf. " +
  "Taken in charge in apparent good order and condition, unless otherwise noted herein, at the place of receipt " +
  "for transport and delivery as mentioned above. One of these original Bills of Lading must be surrendered duly " +
  "endorsed in exchange for the goods. In witness whereof the original Bills of Lading all of this tenor and date " +
  "have been signed in the number stated below, one of which being accomplished the other(s) to be void.";

const numberWords = ["Zero", "One", "Two", "Three", "Four", "Five", "Six"];

function Box({ label, className = "", children }) {
  return (
    <div className={`min-w-0 border-black p-[1mm] ${className}`}>
      <p className="text-[7px] font-bold">{label}</p>
      <div className="whitespace-pre-wrap break-words text-[9px]">{children}</div>
    </div>
  );
}

const cols = "grid grid-cols-[22fr_10fr_38fr_14fr_16fr]";

export default function BillOfLading({ job, bl, original = true, originals = 3 }) {
  return (
    <div
      id="bl-sheet"
      className="min-h-[297mm] w-[210mm] bg-white p-[12mm] text-black shadow-lg"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <div className="border border-black">
        {/* Title */}
        <div className="grid grid-cols-[60fr_40fr] border-b border-black">
          <div className="border-r border-black p-[1mm] text-[10px] font-bold">Ocean Bill of Lading</div>
          <div className="grid grid-cols-[12mm_1fr]">
            <div className="border-r border-black p-[1mm] text-[8px] font-bold">B/L#</div>
            <div className="p-[1mm] text-[9px] font-bold">{bl.blNo}</div>
          </div>
        </div>

        {/* Parties and ports */}
        <div className="grid grid-cols-[60fr_40fr] border-b border-black">
          <div className="border-r border-black">
            <Box label="Shipper" className="h-[17mm] border-b">{bl.shipper}</Box>
            <Box label="Consignee" className="h-[17mm] border-b">{bl.consignee}</Box>
            <Box label="Notify" className="h-[18mm] border-b">{bl.notify}</Box>
            <div className="grid h-[8mm] grid-cols-2 border-b border-black">
              <Box label="Loading Port" className="border-r">{bl.portLoad}</Box>
              <Box label="Receipt Place">{bl.receiptPlace}</Box>
            </div>
            <div className="grid h-[8mm] grid-cols-2 border-b border-black">
              <Box label="Discharge Port" className="border-r">{bl.portDisch}</Box>
              <Box label="Discharge Place">{bl.deliveryPlace || job.portDisch}</Box>
            </div>
            <div className="grid h-[8mm] grid-cols-2">
              <Box label="Vessel Name" className="border-r">{job.vessel}</Box>
              <Box label="Voyage Number">{job.voyage}</Box>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex h-[34mm] flex-col items-center justify-center border-b border-black px-[2mm] text-center">
              <p className="text-[10px] font-bold uppercase text-tide-dark underline">{company.name}</p>
              {(company.address ?? []).map((line) => (
                <p key={line} className="text-[7px]">{line}</p>
              ))}
            </div>
            <Box label="Forwarding Agent (Name & Address)" className="flex-1 border-b" />
            <Box label="Movement" className="h-[8mm]">{bl.movement}</Box>
          </div>
        </div>

        {/* Goods */}
        <div className={`${cols} border-b border-black text-center text-[8px] font-bold`}>
          <div className="border-r border-black p-[1mm]">Marks and No's</div>
          <div className="border-r border-black p-[1mm]">No. Of Pkgs</div>
          <div className="border-r border-black p-[1mm]">Description of Goods</div>
          <div className="border-r border-black p-[1mm]">Gross Wt.</div>
          <div className="p-[1mm]">Measurement</div>
        </div>
        <div className={`${cols} relative h-[85mm] border-b border-black text-[9px]`}>
          <div className="whitespace-pre-wrap break-words border-r border-black p-[1mm]">{bl.marks}</div>
          <div className="border-r border-black p-[1mm] text-center">{bl.packages}</div>
          <div className="whitespace-pre-wrap break-words border-r border-black p-[1mm]">{bl.description}</div>
          <div className="border-r border-black p-[1mm] text-center">{bl.grossWt}</div>
          <div className="p-[1mm] text-center">{bl.volume}</div>
          <p className="absolute bottom-[1mm] left-[1mm] text-[9px] tracking-[0.3em] text-slate-500">
            {original ? "ORIGINAL" : "COPY"}
          </p>
        </div>

        <p className="border-b border-black p-[1mm] text-[6px] leading-snug">{CLAUSE}</p>

        {/* Issue details */}
        <div className="grid grid-cols-3 border-b border-black text-center">
          <div className="border-r border-black p-[1mm]">
            <p className="text-[7px] font-bold">Freight Payable at</p>
            <p className="text-[8px]">{bl.freight}</p>
          </div>
          <div className="border-r border-black p-[1mm]">
            <p className="text-[7px] font-bold">No. of Original B/L's</p>
            <p className="text-[8px]">{numberWords[originals]} ({originals})</p>
          </div>
          <div className="p-[1mm]">
            <p className="text-[7px] font-bold">Place and Date of Issue</p>
            <p className="text-[8px]">{bl.blIssuedAt}</p>
          </div>
        </div>

        {/* Signature */}
        <div className="grid h-[28mm] grid-cols-2">
          <div className="relative border-r border-black p-[1mm]">
            <p className="text-[7px]">Particulars Furnished by Shipper</p>
            <p className="absolute bottom-[1mm] left-[1mm] text-[6px]">
              Applicable only when Document Used as a Combined Transport Bill of Lading
            </p>
          </div>
          <div className="relative p-[1mm]">
            <p className="text-[7px]">Stamp and Signature</p>
            <p className="absolute bottom-[1mm] left-[1mm] text-[6px]">As agents for the Carrier</p>
          </div>
        </div>
      </div>
    </div>
  );
}
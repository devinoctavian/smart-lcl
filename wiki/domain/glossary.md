# Smart LCL Domain Glossary

Canonical vocabulary shared across specs, code types, UI labels, and documentation.
Related: [Personas & Interfaces](personas-and-interfaces.md) | [Shipment Lifecycle](shipment-lifecycle.md).

| Term | Meaning in Smart LCL |
| :--- | :--- |
| **LCL (Less-than-Container Load)** | Sea/cross-border freight mode where multiple exporters share space inside one container and pay per CBM instead of chartering a full container (FCL). |
| **CBM (Cubic Meter)** | Primary volume unit for LCL pricing and container load planning (`L × W × H` in meters). |
| **20GP** | Standard 20-foot General Purpose shipping container used in Warehouse Operator load plans (~33.2 CBM max theoretical, ~28–30 CBM practical). |
| **CFS (Container Freight Station)** | Consolidation warehouse (e.g., CFS Batam) where cargo is received, measured, scanned, and stuffed into shared containers. |
| **UMKM / SME Exporter** | Indonesian micro, small, and medium enterprise exporting goods (e.g., batik, organic coffee, handicrafts, F&B) to Malaysia. |
| **AYU** | Smart LCL's built-in AI assistant helping exporters quote cargo, auto-fill export documents, flag missing certificates, and check tracking/customs status. |
| **PPJK** | *Pengusaha Pengurusan Jasa Kepabeanan* — licensed Indonesian customs broker filing export declarations on behalf of exporters. |
| **PEB** | *Pemberitahuan Ekspor Barang* — Indonesian official export customs declaration submitted through CEISA 4.0. |
| **CEISA 4.0** | Indonesia Directorate General of Customs and Excise (DJBC) digital customs clearance system. |
| **uCustoms** | Royal Malaysian Customs Department digital customs declaration and clearance system. |
| **HS Code** | Harmonized System tariff classification code (e.g., `6208` for textile garments) used to determine export compliance and import duties. |
| **Certificate of Origin (Form D / SKA)** | ASEAN ATIGA origin certificate reducing or eliminating import duties between Indonesia and Malaysia. |
| **SST** | Malaysian Sales and Service Tax included in the Importer's Landed Cost calculation. |
| **Landed Cost** | Total destination cost shown to the Malaysian Importer: `Freight + Import Duty + Sales Tax (SST)`. |
| **Size Mismatch** | Discrepancy between exporter-declared CBM/kg and CFS warehouse-measured CBM/kg (e.g., `Declared 1.2 CBM` vs `Measured 1.4 CBM` = `+0.2 CBM`). |

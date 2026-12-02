import { useState, useEffect } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { Button, Input, Dropdown, Card } from '../../components';
import PageHeader from '../../shared/PageHeader';
import { apiFetch } from '../../shared/api';
import { useNotification } from '../../hooks/useNotification';

export default function QuotationPage() {
  const [masters, setMasters] = useState({
    customers: [],
    lines: [],
    cargotypes: [],
    cargosizes: [],
    ports: [],
    currencies: [],
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { success, error: showError } = useNotification();
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    validity_date: '',
    line: '',
    contract_destination: '',
    ds_cargo_description: '',
    cargo_type: '',
    cargo_size: '',
    frequency: '',
    eff: '',
    wks: '',
    others: '',
    pss: 0,
    bcs: 0,
    value_in_aed: 0,
    sealing_charge: 0,
    tpt: 0,
    vat_certificate_number: '',
    sohar_charges: 0,
    warehouse_charges: 0,
    aodb_port: 0,
    margin: 0,
    total: 0,
    selling_rate_to_customer: 0,
    customer: '',
    port: '',
    currency: '',
  });

  // Load master data
  useEffect(() => {
    const loadMasters = async () => {
      try {
        setLoading(true);
        
        const [customers, lines, cargotypes, cargosizes, ports, currencies] = await Promise.all([
          apiFetch('/masters/customers/?page_size=1000'),
          apiFetch('/masters/lines/?page_size=1000'),
          apiFetch('/masters/cargo-types/?page_size=1000'),
          apiFetch('/masters/cargo-sizes/?page_size=1000'),
          apiFetch('/masters/ports/?page_size=1000'),
          apiFetch('/masters/currencies/?page_size=1000'),
        ]);
        
        // Handle paginated responses
        const processResults = (data) => {
          if (data?.results) return data.results; // Paginated response
          if (Array.isArray(data)) return data; // Direct array
          return [];
        };
        
        setMasters({
          customers: processResults(customers),
          lines: processResults(lines),
          cargotypes: processResults(cargotypes),
          cargosizes: processResults(cargosizes),
          ports: processResults(ports),
          currencies: processResults(currencies),
        });
      } catch (err) {
        console.error('Failed to load master data:', err);
        showError('Failed to load master data');
      } finally {
        setLoading(false);
      }
    };

    loadMasters();
  }, [showError]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDropdownChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      
      // Prepare data for submission
      const submitData = {
        ...formData,
        line: formData.line || null,
        customer: formData.customer || null,
        port: formData.port || null,
        currency: formData.currency || null,
        cargo_type: formData.cargo_type || null,
        cargo_size: formData.cargo_size || null,
      };
      
      await apiFetch('/transactions/quotation/', {
        method: 'POST',
        body: JSON.stringify(submitData),
      });
      
      success('Quotation created successfully');
      handleReset();
    } catch (err) {
      console.error('Submit error:', err);
      showError(err.message || 'Failed to create quotation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      validity_date: '',
      line: '',
      contract_destination: '',
      ds_cargo_description: '',
      cargo_type: '',
      cargo_size: '',
      frequency: '',
      eff: '',
      wks: '',
      others: '',
      pss: 0,
      bcs: 0,
      value_in_aed: 0,
      sealing_charge: 0,
      tpt: 0,
      vat_certificate_number: '',
      sohar_charges: 0,
      warehouse_charges: 0,
      aodb_port: 0,
      margin: 0,
      total: 0,
      selling_rate_to_customer: 0,
      customer: '',
      port: '',
      currency: '',
    });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl">
        <PageHeader title="Quotation" description="Create new quotation" />
        <div className="text-center py-12">Loading master data...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Quotation" description="Create new quotation" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card className="p-4">
          {/* Row 1 */}
          <div className="grid grid-cols-5 gap-3 mb-3">
            <Input
              label="Date"
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
            />
            <Input
              label="Validity Date"
              type="date"
              name="validity_date"
              value={formData.validity_date}
              onChange={handleInputChange}
            />
            <Dropdown
              label="Line"
              options={masters.lines.map(l => ({ label: l.name, value: l.id }))}
              value={formData.line}
              onChange={value => handleDropdownChange('line', value)}
            />
            <Input
              label="Contract Destination"
              name="contract_destination"
              value={formData.contract_destination}
              onChange={handleInputChange}
              placeholder="Destination"
            />
            <Input
              label="DS Cargo Description"
              name="ds_cargo_description"
              value={formData.ds_cargo_description}
              onChange={handleInputChange}
              placeholder="Description"
            />
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-5 gap-3 mb-3">
            <Dropdown
              label="Cargo Type"
              options={masters.cargotypes.map(ct => ({ label: ct.name, value: ct.id }))}
              value={formData.cargo_type}
              onChange={value => handleDropdownChange('cargo_type', value)}
            />
            <Dropdown
              label="Cargo Size"
              options={masters.cargosizes.map(cs => ({ label: cs.name, value: cs.id }))}
              value={formData.cargo_size}
              onChange={value => handleDropdownChange('cargo_size', value)}
            />
            <Input
              label="Frequency"
              name="frequency"
              value={formData.frequency}
              onChange={handleInputChange}
              placeholder="Freq"
            />
            <Input
              label="EFF"
              name="eff"
              value={formData.eff}
              onChange={handleInputChange}
              placeholder="EFF"
            />
            <Input
              label="WKS"
              name="wks"
              value={formData.wks}
              onChange={handleInputChange}
              placeholder="WKS"
            />
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-5 gap-3 mb-3">
            <Input
              label="Others"
              name="others"
              value={formData.others}
              onChange={handleInputChange}
              placeholder="Others"
            />
            <Input
              label="PSS"
              type="number"
              step="0.01"
              name="pss"
              value={formData.pss}
              onChange={handleInputChange}
              placeholder="PSS"
            />
            <Input
              label="BCS"
              type="number"
              step="0.01"
              name="bcs"
              value={formData.bcs}
              onChange={handleInputChange}
              placeholder="BCS"
            />
            <Input
              label="Value in AED"
              type="number"
              step="0.01"
              name="value_in_aed"
              value={formData.value_in_aed}
              onChange={handleInputChange}
              placeholder="Value"
            />
            <Input
              label="Sealing Charge"
              type="number"
              step="0.01"
              name="sealing_charge"
              value={formData.sealing_charge}
              onChange={handleInputChange}
              placeholder="Charge"
            />
          </div>

          {/* Row 4 */}
          <div className="grid grid-cols-5 gap-3 mb-3">
            <Input
              label="TPT"
              type="number"
              step="0.01"
              name="tpt"
              value={formData.tpt}
              onChange={handleInputChange}
              placeholder="TPT"
            />
            <Input
              label="VAT Certificate Number"
              name="vat_certificate_number"
              value={formData.vat_certificate_number}
              onChange={handleInputChange}
              placeholder="VAT No"
            />
            <Input
              label="SOHAR Charges"
              type="number"
              step="0.01"
              name="sohar_charges"
              value={formData.sohar_charges}
              onChange={handleInputChange}
              placeholder="SOHAR"
            />
            <Input
              label="Warehouse Charges"
              type="number"
              step="0.01"
              name="warehouse_charges"
              value={formData.warehouse_charges}
              onChange={handleInputChange}
              placeholder="Warehouse"
            />
            <Input
              label="ADOB Port"
              type="number"
              step="0.01"
              name="aodb_port"
              value={formData.aodb_port}
              onChange={handleInputChange}
              placeholder="ADOB"
            />
          </div>

          {/* Row 5 */}
          <div className="grid grid-cols-5 gap-3 mb-3">
            <Input
              label="Margin"
              type="number"
              step="0.01"
              name="margin"
              value={formData.margin}
              onChange={handleInputChange}
              placeholder="Margin"
            />
            <Input
              label="Total"
              type="number"
              step="0.01"
              name="total"
              value={formData.total}
              onChange={handleInputChange}
              placeholder="Total"
            />
            <Input
              label="Selling Rate to Customer"
              type="number"
              step="0.01"
              name="selling_rate_to_customer"
              value={formData.selling_rate_to_customer}
              onChange={handleInputChange}
              placeholder="Rate"
            />
            <Dropdown
              label="Customer"
              options={masters.customers.map(c => ({ label: c.name, value: c.id }))}
              value={formData.customer}
              onChange={value => handleDropdownChange('customer', value)}
            />
            <Dropdown
              label="Port"
              options={masters.ports.map(p => ({ label: p.name, value: p.id }))}
              value={formData.port}
              onChange={value => handleDropdownChange('port', value)}
            />
          </div>

          {/* Row 6 - Last row */}
          <div className="grid grid-cols-5 gap-3">
            <Dropdown
              label="Currency"
              options={masters.currencies.map(c => ({ label: c.name, value: c.id }))}
              value={formData.currency}
              onChange={value => handleDropdownChange('currency', value)}
            />
            <div className="col-span-4" />
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={handleReset}
            icon={X}
            disabled={submitting}
          >
            Reset
          </Button>
          <Button
            type="submit"
            icon={Save}
            loading={submitting}
          >
            Save Quotation
          </Button>
        </div>
      </form>
    </div>
  );
}

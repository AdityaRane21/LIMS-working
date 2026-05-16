import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  Input,
  Button,
  Card,
  Row,
  Col,
  Switch,
  InputNumber,
  Typography,
  message,
  Divider,
  Space,
  Select,
  DatePicker,
  Table,
  Checkbox,
  Tabs,
} from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../../utils/api';

const { Title } = Typography;

const SampleFormPage = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [samples, setSamples] = useState([{ sample: '', quantity: 1 }]);
  const [additionalDetails, setAdditionalDetails] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/customers', { params: { limit: 500 } }),
      api.get('/users', { params: { limit: 100 } }).catch(() => ({ data: { data: [] } })),
    ]).then(([custRes, userRes]) => {
      setCustomers(custRes.data.data || []);
      setUsers(userRes.data.data || []);
    });
  }, []);

  const addSampleLine = () => setSamples([...samples, { sample: '', quantity: 1 }]);
  const removeSampleLine = (i) => setSamples(samples.filter((_, idx) => idx !== i));
  const updateSampleLine = (i, field, value) => {
    const next = [...samples];
    next[i] = { ...next[i], [field]: value };
    setSamples(next);
  };

  const onFinish = async (values) => {
    if (!samples.length || !samples[0].sample) {
      return message.warning('Add at least one sample line');
    }
    setSaving(true);
    try {
      const payload = {
        ...values,
        inwardDate: values.inwardDate?.toISOString?.() || new Date(),
        referenceDate: values.referenceDate?.toISOString?.() || undefined,
        poDate: values.poDate?.toISOString?.() || undefined,
        reportExpectedDate: values.reportExpectedDate?.toISOString?.() || undefined,
        samples: samples.filter((s) => s.sample),
        sampleAdditionalDetails: additionalDetails.filter((d) => d.description),
        deviation: values.deviation || {},
      };
      const { data } = await api.post('/samples', payload);
      message.success(`Sample registered: ${data.data.sinNo}`);
      navigate(`/samples/${data.data._id}`);
    } catch (err) {
      message.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSaving(false);
    }
  };

  const sampleColumns = [
    {
      title: 'Sample Description',
      key: 'sample',
      render: (_, __, i) => (
        <Input
          placeholder="Plate, Pipe, Rod..."
          value={samples[i].sample}
          onChange={(e) => updateSampleLine(i, 'sample', e.target.value)}
        />
      ),
    },
    {
      title: 'Material Type',
      key: 'materialType',
      render: (_, __, i) => (
        <Input
          value={samples[i].materialType}
          onChange={(e) => updateSampleLine(i, 'materialType', e.target.value)}
        />
      ),
    },
    {
      title: 'Identification',
      key: 'id',
      render: (_, __, i) => (
        <Input
          value={samples[i].sampleIdentification}
          onChange={(e) => updateSampleLine(i, 'sampleIdentification', e.target.value)}
        />
      ),
    },
    { title: 'Qty', key: 'qty', width: 80, render: (_, __, i) => (
      <InputNumber min={1} value={samples[i].quantity} onChange={(v) => updateSampleLine(i, 'quantity', v)} />
    )},
    {
      title: '',
      key: 'del',
      width: 50,
      render: (_, __, i) =>
        samples.length > 1 ? (
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeSampleLine(i)} />
        ) : null,
    },
  ];

  return (
    <Card>
      <Title level={4}>Sample Inward / Registration</Title>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          inwardDate: dayjs(),
          receiptMode: 'byHand',
          forTesting: true,
          inAccreditationScope: true,
          gstPercent: 18,
          deviation: {},
        }}
      >
        <Tabs
          items={[
            {
              key: 'basic',
              label: 'Basic Info',
              children: (
                <>
                  <Row gutter={16}>
                    <Col xs={24} md={12}>
                      <Form.Item name="customerId" label="Customer" rules={[{ required: true }]}>
                        <Select
                          showSearch
                          optionFilterProp="label"
                          placeholder="Select customer"
                          options={customers.map((c) => ({
                            value: c._id,
                            label: `${c.customerName}${c.isBlocked ? ' (BLOCKED)' : ''}`,
                            disabled: c.isBlocked && !c.isPremium && !c.premiumCustomer,
                          }))}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={6}>
                      <Form.Item name="inwardDate" label="Inward Date">
                        <DatePicker style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={6}>
                      <Form.Item name="inwardTime" label="Inward Time">
                        <Input placeholder="HH:MM" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={6}>
                      <Form.Item name="isExpress" label="Urgent / Express" valuePropName="checked">
                        <Switch />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={6}>
                      <Form.Item name="noBill" label="No Bill" valuePropName="checked">
                        <Switch />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={6}>
                      <Form.Item name="receiptMode" label="Receipt Mode">
                        <Select
                          options={[
                            { value: 'byHand', label: 'By Hand' },
                            { value: 'byCourier', label: 'By Courier' },
                            { value: 'byCustomer', label: 'By Customer' },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={6}>
                      <Form.Item name="allottedTo" label="Allotted To">
                        <Select
                          allowClear
                          options={users.map((u) => ({ value: u._id, label: u.userName }))}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item name="referenceNo" label="Challan / Reference No">
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item name="referenceDate" label="Reference Date">
                        <DatePicker style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item name="poNo" label="PO No">
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item name="reportIssuedTo" label="Report Issued To">
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item name="customerRemarks" label="Customer Remarks">
                        <Input.TextArea rows={2} />
                      </Form.Item>
                    </Col>
                  </Row>
                </>
              ),
            },
            {
              key: 'samples',
              label: 'Sample Lines',
              children: (
                <>
                  <Table
                    dataSource={samples.map((s, i) => ({ ...s, key: i }))}
                    columns={sampleColumns}
                    pagination={false}
                    size="small"
                    style={{ marginBottom: 12 }}
                  />
                  <Button type="dashed" icon={<PlusOutlined />} onClick={addSampleLine} block>
                    Add Sample Line
                  </Button>
                </>
              ),
            },
            {
              key: 'details',
              label: 'Additional Details',
              children: (
                <>
                  {additionalDetails.map((d, i) => (
                    <Row gutter={8} key={i} style={{ marginBottom: 8 }}>
                      <Col span={10}>
                        <Input
                          placeholder="Description"
                          value={d.description}
                          onChange={(e) => {
                            const n = [...additionalDetails];
                            n[i].description = e.target.value;
                            setAdditionalDetails(n);
                          }}
                        />
                      </Col>
                      <Col span={10}>
                        <Input
                          placeholder="Value"
                          value={d.value}
                          onChange={(e) => {
                            const n = [...additionalDetails];
                            n[i].value = e.target.value;
                            setAdditionalDetails(n);
                          }}
                        />
                      </Col>
                      <Col span={4}>
                        <Button danger onClick={() => setAdditionalDetails(additionalDetails.filter((_, j) => j !== i))}>
                          Remove
                        </Button>
                      </Col>
                    </Row>
                  ))}
                  <Button
                    type="dashed"
                    onClick={() => setAdditionalDetails([...additionalDetails, { description: '', value: '' }])}
                  >
                    Add Detail Row
                  </Button>
                  <Divider />
                  <Title level={5}>Deviation Checklist</Title>
                  <Form.Item name={['deviation', 'damage']} valuePropName="checked">
                    <Checkbox>Damage</Checkbox>
                  </Form.Item>
                  <Form.Item name={['deviation', 'sizeNotMentioned']} valuePropName="checked">
                    <Checkbox>Size Not Mentioned</Checkbox>
                  </Form.Item>
                  <Form.Item name={['deviation', 'quantityInsufficient']} valuePropName="checked">
                    <Checkbox>Quantity Insufficient</Checkbox>
                  </Form.Item>
                  <Form.Item name={['deviation', 'improperStamp']} valuePropName="checked">
                    <Checkbox>Improper Stamp</Checkbox>
                  </Form.Item>
                  <Form.Item name={['deviation', 'testDetailNotProvided']} valuePropName="checked">
                    <Checkbox>Test Detail Not Provided</Checkbox>
                  </Form.Item>
                </>
              ),
            },
            {
              key: 'payment',
              label: 'Payment',
              children: (
                <Row gutter={16}>
                  <Col xs={24} md={6}>
                    <Form.Item name="totalAmount" label="Total Amount">
                      <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={6}>
                    <Form.Item name="discountPercent" label="Discount %">
                      <InputNumber style={{ width: '100%' }} min={0} max={100} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={6}>
                    <Form.Item name="gstPercent" label="GST %">
                      <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={6}>
                    <Form.Item name="amountPaid" label="Amount Paid">
                      <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item name="paymentMode" label="Payment Mode">
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item name="isReturnable" label="Returnable" valuePropName="checked">
                      <Switch />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item name="isWitnessRequired" label="Witness Required" valuePropName="checked">
                      <Switch />
                    </Form.Item>
                  </Col>
                </Row>
              ),
            },
          ]}
        />

        <Divider />
        <Space>
          <Button type="primary" htmlType="submit" loading={saving} size="large">
            Save Sample Inward
          </Button>
          <Button onClick={() => navigate('/samples')}>Cancel</Button>
        </Space>
      </Form>
    </Card>
  );
};

export default SampleFormPage;

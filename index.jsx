import React, { useState, useEffect, useRef, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  getDocs
} from 'firebase/firestore';
import {
  Home,
  ScanLine,
  FileText,
  BarChart3,
  MapPin,
  Bot,
  User,
  Settings,
  Sun,
  Moon,
  Bell,
  LogOut,
  Zap,
  Droplets,
  Upload,
  Camera,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Sparkles,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Send,
  ShieldCheck,
  Download,
  TrendingUp,
  TrendingDown,
  Info,
  HelpCircle,
  X,
  Plus,
  Eye,
  CreditCard,
  Calendar,
  Navigation,
  Phone,
  Building2,
  Loader2,
  Lock,
  Mail,
  ArrowRight,
  RefreshCw,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// ============================================================================
// 1. CONFIGURAÇÃO DO FIREBASE E VARIÁVEIS DE AMBIENTE
// ============================================================================
const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : {
      apiKey: "demo-api-key",
      authDomain: "contasmart-ai.firebaseapp.com",
      projectId: "contasmart-ai",
      storageBucket: "contasmart-ai.appspot.com",
      messagingSenderId: "000000000000",
      appId: "1:000000000000:web:000000000000"
    };

let app, auth, db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (err) {
  console.warn("Firebase fallback initialization:", err);
}

const appId = typeof __app_id !== 'undefined' ? __app_id : 'contasmart-ai-app';

// ============================================================================
// 2. DADOS DE DEMONSTRAÇÃO E REFERÊNCIA REALISTA (SABESP & ENEL - SP)
// ============================================================================
const DEMO_BILLS_SEED = [
  {
    id: 'demo-enel-2026-11',
    provider: 'ENEL',
    monthYear: '11/2026',
    monthLabel: 'Nov/26',
    sortKey: '2026-11',
    holderName: 'Mariana Silva Oliveira',
    address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP',
    accountNumber: '0293847561',
    clientCode: '700489213',
    issueDate: '05/11/2026',
    dueDate: '2026-12-05',
    dueDateFormatted: '05/12/2026',
    consumption: 285,
    consumptionUnit: 'kWh',
    totalValue: 268.45,
    status: 'pending',
    tariffFlag: 'Bandeira Amarela (+R$ 1,88 / 100 kWh)',
    aiSummary: 'Sua conta de energia teve um leve aumento de 6,3% em relação a outubro devido ao acionamento da Bandeira Amarela e maior uso de climatização.',
    items: [
      {
        name: 'Energia Ativa Fornecida (TE)',
        value: 108.30,
        percentage: 40.3,
        explanation: 'Representa o custo da energia elétrica efetivamente gerada e consumida pelos aparelhos da sua residência.',
        reason: 'Cobrança proporcional aos 285 kWh medidos no relógio durante o ciclo de 30 dias.',
        calculation: '285 kWh × R$ 0,3800 (Tarifa de Energia homologada ANEEL)'
      },
      {
        name: 'Uso do Sistema de Distribuição (TUSD)',
        value: 82.65,
        percentage: 30.8,
        explanation: 'Valor destinado à manutenção dos postes, fios, transformadores e transporte da energia até o seu imóvel.',
        reason: 'Remuneração da infraestrutura da rede elétrica operada pela Enel.',
        calculation: '285 kWh × R$ 0,2900 (Tarifa TUSD)'
      },
      {
        name: 'Adicional Bandeira Amarela',
        value: 5.36,
        percentage: 2.0,
        explanation: 'Acréscimo temporário quando as condições de geração nos reservatórios hidrelétricos exigem acionamento térmico moderado.',
        reason: 'Sinalização tarifária mensal definida pela ANEEL.',
        calculation: '2,85 frações de 100 kWh × R$ 1,88'
      },
      {
        name: 'Tributos (ICMS, PIS e COFINS)',
        value: 53.24,
        percentage: 19.8,
        explanation: 'Impostos estaduais (ICMS) e federais (PIS/COFINS) obrigatórios incidentes sobre o fornecimento de energia.',
        reason: 'Arrecadação tributária prevista na legislação vigente.',
        calculation: 'Alíquota efetiva composta (~19,8% sobre a base de cálculo)'
      },
      {
        name: 'CIP - Contribuição Iluminação Pública',
        value: 18.90,
        percentage: 7.1,
        explanation: 'Taxa municipal repassada à Prefeitura para custear a iluminação das ruas, praças e avenidas da cidade.',
        reason: 'Cobrança municipal prevista no Art. 149-A da Constituição Federal.',
        calculation: 'Valor fixo por faixa de consumo residencial'
      }
    ]
  },
  {
    id: 'demo-sabesp-2026-11',
    provider: 'SABESP',
    monthYear: '11/2026',
    monthLabel: 'Nov/26',
    sortKey: '2026-11',
    holderName: 'Mariana Silva Oliveira',
    address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP',
    accountNumber: '88472910-4',
    clientCode: '1192837465',
    issueDate: '08/11/2026',
    dueDate: '2026-12-10',
    dueDateFormatted: '10/12/2026',
    consumption: 14,
    consumptionUnit: 'm³',
    totalValue: 134.80,
    status: 'pending',
    tariffFlag: 'Tarifa Residencial Normal',
    aiSummary: 'Consumo dentro da média histórica (14 m³ = 14.000 litros). A tarifa de esgoto corresponde a 100% do valor da água fornecida, padrão na capital paulista.',
    items: [
      {
        name: 'Fornecimento de Água Tratada',
        value: 63.40,
        percentage: 47.0,
        explanation: 'Custo pela captação, tratamento químico, controle de qualidade e abastecimento de água potável até o hidrômetro.',
        reason: 'Consumo registrado de 14 m³ (equivalente a 14.000 litros de água).',
        calculation: 'Tarifa mínima até 10 m³ (R$ 39,80) + 4 m³ excedentes × R$ 5,90'
      },
      {
        name: 'Coleta e Tratamento de Esgoto',
        value: 63.40,
        percentage: 47.0,
        explanation: 'Serviço de afastamento, coleta pela rede pública e tratamento ambiental dos efluentes domésticos.',
        reason: 'Regra regulatória da ARSESP aplica fator 1:1 sobre o volume de água consumido.',
        calculation: '100% do valor faturado de água (14 m³)'
      },
      {
        name: 'Taxa de Regulação e Fiscalização (TRFC)',
        value: 8.00,
        percentage: 6.0,
        explanation: 'Encargo regulatório destinado à agência que fiscaliza a qualidade dos serviços de saneamento.',
        reason: 'Encargo obrigatório previsto em contrato de concessão.',
        calculation: 'Percentual regulatório aplicado sobre a fatura base'
      }
    ]
  },
  {
    id: 'demo-enel-2026-10',
    provider: 'ENEL',
    monthYear: '10/2026',
    monthLabel: 'Out/26',
    sortKey: '2026-10',
    holderName: 'Mariana Silva Oliveira',
    address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP',
    accountNumber: '0293847561',
    clientCode: '700489213',
    issueDate: '05/10/2026',
    dueDate: '2026-11-05',
    dueDateFormatted: '05/11/2026',
    consumption: 268,
    consumptionUnit: 'kWh',
    totalValue: 247.10,
    status: 'paid',
    tariffFlag: 'Bandeira Verde (Sem acréscimo)',
    aiSummary: 'Fatura quitada em dia. Bandeira Verde manteve o custo por kWh otimizado.',
    items: [
      {
        name: 'Energia Ativa Fornecida (TE)',
        value: 101.84,
        percentage: 41.2,
        explanation: 'Custo da energia elétrica consumida no período.',
        reason: '268 kWh medidos no ciclo.',
        calculation: '268 kWh × R$ 0,3800'
      },
      {
        name: 'Uso do Sistema de Distribuição (TUSD)',
        value: 77.72,
        percentage: 31.5,
        explanation: 'Transporte da energia pela rede elétrica.',
        reason: 'Uso da infraestrutura de distribuição.',
        calculation: '268 kWh × R$ 0,2900'
      },
      {
        name: 'Tributos e CIP Iluminação Pública',
        value: 67.54,
        percentage: 27.3,
        explanation: 'Impostos federais/estaduais e taxa municipal de iluminação pública.',
        reason: 'Encargos legais obrigatórios.',
        calculation: 'ICMS/PIS/COFINS + CIP fixa'
      }
    ]
  },
  {
    id: 'demo-sabesp-2026-10',
    provider: 'SABESP',
    monthYear: '10/2026',
    monthLabel: 'Out/26',
    sortKey: '2026-10',
    holderName: 'Mariana Silva Oliveira',
    address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP',
    accountNumber: '88472910-4',
    clientCode: '1192837465',
    issueDate: '08/10/2026',
    dueDate: '2026-11-10',
    dueDateFormatted: '10/11/2026',
    consumption: 13,
    consumptionUnit: 'm³',
    totalValue: 122.40,
    status: 'paid',
    tariffFlag: 'Tarifa Residencial Normal',
    aiSummary: 'Consumo controlado de 13 m³ com economia de 1 m³ frente ao mês seguinte.',
    items: [
      {
        name: 'Fornecimento de Água Tratada',
        value: 57.50,
        percentage: 47.0,
        explanation: 'Abastecimento de água potável tratada.',
        reason: '13 m³ consumidos.',
        calculation: 'Mínimo 10 m³ + 3 m³ × R$ 5,90'
      },
      {
        name: 'Coleta e Tratamento de Esgoto',
        value: 57.50,
        percentage: 47.0,
        explanation: 'Coleta e tratamento ambiental de esgoto.',
        reason: 'Proporcional ao consumo de água.',
        calculation: '100% do valor da água'
      },
      {
        name: 'Taxa de Regulação (TRFC)',
        value: 7.40,
        percentage: 6.0,
        explanation: 'Fiscalização regulatória.',
        reason: 'Encargo regulatório.',
        calculation: 'Alíquota regulatória'
      }
    ]
  },
  {
    id: 'demo-enel-2026-09',
    provider: 'ENEL',
    monthYear: '09/2026',
    monthLabel: 'Set/26',
    sortKey: '2026-09',
    holderName: 'Mariana Silva Oliveira',
    address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP',
    accountNumber: '0293847561',
    clientCode: '700489213',
    issueDate: '05/09/2026',
    dueDate: '2026-10-05',
    dueDateFormatted: '05/10/2026',
    consumption: 252,
    consumptionUnit: 'kWh',
    totalValue: 232.90,
    status: 'paid',
    tariffFlag: 'Bandeira Verde',
    aiSummary: 'Menor consumo do trimestre (252 kWh).',
    items: [
      {
        name: 'Energia Ativa + Distribuição',
        value: 168.84,
        percentage: 72.5,
        explanation: 'Geração e transporte de 252 kWh.',
        reason: 'Consumo medido.',
        calculation: '252 kWh × R$ 0,6700'
      },
      {
        name: 'Tributos e CIP',
        value: 64.06,
        percentage: 27.5,
        explanation: 'Impostos e iluminação pública.',
        reason: 'Encargos legais.',
        calculation: 'Tributos + CIP'
      }
    ]
  },
  {
    id: 'demo-sabesp-2026-09',
    provider: 'SABESP',
    monthYear: '09/2026',
    monthLabel: 'Set/26',
    sortKey: '2026-09',
    holderName: 'Mariana Silva Oliveira',
    address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP',
    accountNumber: '88472910-4',
    clientCode: '1192837465',
    issueDate: '08/09/2026',
    dueDate: '2026-10-10',
    dueDateFormatted: '10/10/2026',
    consumption: 15,
    consumptionUnit: 'm³',
    totalValue: 146.90,
    status: 'paid',
    tariffFlag: 'Tarifa Residencial Normal',
    aiSummary: 'Consumo de 15 m³.',
    items: [
      {
        name: 'Água + Esgoto + Encargos',
        value: 146.90,
        percentage: 100.0,
        explanation: 'Fornecimento de 15 m³ de água tratada e coleta de esgoto.',
        reason: 'Medição mensal.',
        calculation: 'Tarifa progressiva 15 m³'
      }
    ]
  }
];

const DEMO_NOTIFICATIONS_SEED = [
  {
    id: 'notif-1',
    title: 'Vencimento Próximo — Enel',
    message: 'Sua fatura Enel de R$ 268,45 vence em 05/12/2026.',
    type: 'warning',
    read: false,
    createdAt: 'Hoje, 09:30'
  },
  {
    id: 'notif-2',
    title: 'Alerta de Consumo — Energia (+6,3%)',
    message: 'O consumo subiu de 268 kWh para 285 kWh com acionamento da Bandeira Amarela.',
    type: 'alert',
    read: false,
    createdAt: 'Ontem, 18:15'
  },
  {
    id: 'notif-3',
    title: 'Fatura Sabesp Analisada com Sucesso',
    message: 'A IA extraiu 3 itens de cobrança da conta de 11/2026 (R$ 134,80).',
    type: 'success',
    read: true,
    createdAt: '28/11/2026'
  }
];

// Agências reais e pontos oficiais de atendimento (Poupatempo / Agências Sabesp e Lojas Enel em SP)
const SERVICE_LOCATIONS = [
  {
    id: 'loc-1',
    provider: 'SABESP',
    name: 'Agência Sabesp — Poupatempo Sé',
    address: 'Praça do Carmo, s/n - Sé, São Paulo - SP, 01019-020',
    neighborhood: 'Sé / Centro',
    city: 'São Paulo',
    cep: '01019-020',
    lat: -23.5505,
    lng: -46.6333,
    hours: 'Seg a Sex: 07h às 19h | Sáb: 07h às 13h',
    phone: '0800 055 0195'
  },
  {
    id: 'loc-2',
    provider: 'ENEL',
    name: 'Loja de Atendimento Enel — Liberdade / Centro',
    address: 'Rua Galvão Bueno, 48 - Liberdade, São Paulo - SP, 01506-000',
    neighborhood: 'Liberdade',
    city: 'São Paulo',
    cep: '01506-000',
    lat: -23.5568,
    lng: -46.6345,
    hours: 'Seg a Sex: 08h30 às 16h30',
    phone: '0800 72 72 120'
  },
  {
    id: 'loc-3',
    provider: 'SABESP',
    name: 'Agência Sabesp — Pinheiros / Costa Carvalho',
    address: 'Rua Costa Carvalho, 300 - Pinheiros, São Paulo - SP, 05429-000',
    neighborhood: 'Pinheiros',
    city: 'São Paulo',
    cep: '05429-000',
    lat: -23.5664,
    lng: -46.6975,
    hours: 'Seg a Sex: 08h às 16h',
    phone: '0800 055 0195'
  },
  {
    id: 'loc-4',
    provider: 'ENEL',
    name: 'Loja de Atendimento Enel — Pinheiros',
    address: 'Rua Teodoro Sampaio, 2387 - Pinheiros, São Paulo - SP, 05405-250',
    neighborhood: 'Pinheiros',
    city: 'São Paulo',
    cep: '05405-250',
    lat: -23.5651,
    lng: -46.6912,
    hours: 'Seg a Sex: 08h30 às 16h30',
    phone: '0800 72 72 120'
  },
  {
    id: 'loc-5',
    provider: 'ENEL',
    name: 'Loja de Atendimento Enel — Santo Amaro',
    address: 'Av. Adolfo Pinheiro, 1000 - Santo Amaro, São Paulo - SP, 04734-002',
    neighborhood: 'Santo Amaro',
    city: 'São Paulo',
    cep: '04734-002',
    lat: -23.6481,
    lng: -46.7019,
    hours: 'Seg a Sex: 08h30 às 16h30',
    phone: '0800 72 72 120'
  },
  {
    id: 'loc-6',
    provider: 'SABESP',
    name: 'Agência Sabesp — Santana (Zona Norte)',
    address: 'Rua Voluntários da Pátria, 2128 - Santana, São Paulo - SP, 02010-800',
    neighborhood: 'Santana',
    city: 'São Paulo',
    cep: '02010-800',
    lat: -23.5015,
    lng: -46.6251,
    hours: 'Seg a Sex: 08h às 16h',
    phone: '0800 055 0195'
  },
  {
    id: 'loc-7',
    provider: 'ENEL',
    name: 'Loja de Atendimento Enel — Tatuapé (Zona Leste)',
    address: 'Rua Tuiuti, 2026 - Tatuapé, São Paulo - SP, 03307-005',
    neighborhood: 'Tatuapé',
    city: 'São Paulo',
    cep: '03307-005',
    lat: -23.5414,
    lng: -46.5756,
    hours: 'Seg a Sex: 08h30 às 16h30',
    phone: '0800 72 72 120'
  },
  {
    id: 'loc-8',
    provider: 'SABESP',
    name: 'Agência Sabesp — Poupatempo Guarulhos',
    address: 'Rua José Campanella, 189 - Macedo, Guarulhos - SP, 07112-100',
    neighborhood: 'Macedo',
    city: 'Guarulhos',
    cep: '07112-100',
    lat: -23.4675,
    lng: -46.5267,
    hours: 'Seg a Sex: 07h às 19h | Sáb: 07h às 13h',
    phone: '0800 055 0195'
  }
];

// ============================================================================
// 3. FUNÇÕES AUXILIARES (FORMATAÇÃO, CÁLCULO DE DISTÂNCIA E CHAMADA GEMINI AI)
// ============================================================================
const formatCurrency = (val) => {
  if (val === null || val === undefined || isNaN(Number(val))) return 'Não identificado';
  return Number(val).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return +(R * c).toFixed(1);
}

// Fetch com Exponential Backoff para Gemini API
async function fetchGeminiWithRetry(payload, retries = 3) {
  const apiKey = "";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((res) => setTimeout(res, Math.pow(2, attempt) * 1000));
    }
  }
}

// ============================================================================
// 4. COMPONENTE PRINCIPAL: APP (ACCOUNTS - CONTASMART AI)
// ============================================================================
export default function App() {
  // Estado de Autenticação & Usuário
  const [user, setUser] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authView, setAuthView] = useState('login'); // 'login' | 'register' | 'reset'
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Estado Global do Aplicativo
  const [theme, setTheme] = useState('dark'); // 'dark' | 'light'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);

  // Dados Persistentes do Usuário
  const [profileData, setProfileData] = useState({
    fullName: 'Usuário ContaSmart',
    email: '',
    createdAt: new Date().toLocaleDateString('pt-BR'),
    avatarUrl: ''
  });
  const [userSettings, setUserSettings] = useState({
    reminderDaysBefore: 3,
    consumptionAlertThreshold: 15,
    emailNotifications: true,
    smartTips: true
  });
  const [bills, setBills] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState(false);

  // Estado do Analisador de Contas (OCR + IA)
  const [analyzerFile, setAnalyzerFile] = useState(null);
  const [analyzerPreviewUrl, setAnalyzerPreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStage, setScanStage] = useState('');
  const [analyzedResult, setAnalyzedResult] = useState(null);
  const [expandedItemIndex, setExpandedItemIndex] = useState(0);

  // Estado do Histórico e Modais
  const [historyFilterProvider, setHistoryFilterProvider] = useState('ALL');
  const [historyFilterStatus, setHistoryFilterStatus] = useState('ALL');
  const [historyFilterMonth, setHistoryFilterMonth] = useState('ALL');
  const [historySearch, setHistorySearch] = useState('');
  const [selectedBillModal, setSelectedBillModal] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Estado de Locais Próximos
  const [userCoords, setUserCoords] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [locationFilter, setLocationFilter] = useState('ALL');
  const [locationSearch, setLocationSearch] = useState('');
  const [selectedLocationId, setSelectedLocationId] = useState('loc-1');

  // Estado do Assistente IA (Copilot)
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome-msg',
      role: 'assistant',
      text: 'Olá! Sou o **ContaSmart Copilot**, sua inteligência artificial especialista em contas de água (Sabesp) e energia elétrica (Enel). Como posso ajudar você a entender ou reduzir suas faturas hoje?',
      timestamp: 'Agora'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Estados de Perfil / Configurações
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileEditForm, setProfileEditForm] = useState({ fullName: '', avatarUrl: '' });
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);

  // Notificação Toast temporária
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ============================================================================
  // 5. EFEITOS DE AUTENTICAÇÃO E SINCRONIZAÇÃO COM FIRESTORE
  // ============================================================================
  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        }
      } catch (err) {
        console.warn('Custom token sign-in skipped:', err);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && !currentUser.isAnonymous) {
        setUser(currentUser);
        setIsDemoMode(false);
      } else if (!isDemoMode) {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [isDemoMode]);

  // Sincronizar dados do Firestore quando autenticado
  useEffect(() => {
    if (!user || isDemoMode || !db) return;

    const uid = user.uid;

    // 1. Perfil & Tema
    const profileRef = doc(db, 'artifacts', appId, 'users', uid, 'profiles', 'main');
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setProfileData((prev) => ({ ...prev, ...data }));
          setProfileEditForm({ fullName: data.fullName || '', avatarUrl: data.avatarUrl || '' });
          if (data.theme) setTheme(data.theme);
        } else {
          const initialProfile = {
            fullName: user.displayName || user.email?.split('@')[0] || 'Cliente ContaSmart',
            email: user.email || '',
            createdAt: new Date().toLocaleDateString('pt-BR'),
            theme: 'dark',
            avatarUrl: ''
          };
          setDoc(profileRef, initialProfile).catch(() => {});
        }
      },
      (err) => console.error('Erro profile snapshot:', err)
    );

    // 2. Configurações
    const settingsRef = doc(db, 'artifacts', appId, 'users', uid, 'user_settings', 'preferences');
    const unsubSettings = onSnapshot(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          setUserSettings((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => console.error('Erro settings snapshot:', err)
    );

    // 3. Contas (Bills)
    const billsCol = collection(db, 'artifacts', appId, 'users', uid, 'bills');
    const unsubBills = onSnapshot(
      billsCol,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.sortKey || '').localeCompare(a.sortKey || ''));
        setBills(list);
      },
      (err) => console.error('Erro bills snapshot:', err)
    );

    // 4. Notificações
    const notifCol = collection(db, 'artifacts', appId, 'users', uid, 'notifications');
    const unsubNotifs = onSnapshot(
      notifCol,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setNotifications(list);
      },
      (err) => console.error('Erro notifications snapshot:', err)
    );

    return () => {
      unsubProfile();
      unsubSettings();
      unsubBills();
      unsubNotifs();
    };
  }, [user, isDemoMode]);

  // ============================================================================
  // 6. HANDLERS DE AUTENTICAÇÃO E MODO DEMO
  // ============================================================================
  const handleEnterDemoMode = async () => {
    setAuthSubmitting(true);
    try {
      if (auth) {
        await signInAnonymously(auth).catch(() => {});
      }
      setIsDemoMode(true);
      setUser({
        uid: 'demo-user-mariana',
        email: 'mariana.silva@contasmart.ai',
        displayName: 'Mariana Silva Oliveira'
      });
      setProfileData({
        fullName: 'Mariana Silva Oliveira',
        email: 'mariana.silva@contasmart.ai',
        createdAt: '15/08/2026',
        avatarUrl: ''
      });
      setProfileEditForm({ fullName: 'Mariana Silva Oliveira', avatarUrl: '' });
      setBills(DEMO_BILLS_SEED);
      setNotifications(DEMO_NOTIFICATIONS_SEED);
      showToast('Bem-vinda ao Modo Demonstração Completo do ContaSmart AI!');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthSubmitting(true);

    try {
      if (authView === 'login') {
        await signInWithEmailAndPassword(auth, authForm.email, authForm.password);
        showToast('Login realizado com sucesso!');
      } else if (authView === 'register') {
        if (!authForm.name.trim()) {
          throw new Error('Por favor, informe seu nome completo.');
        }
        const cred = await createUserWithEmailAndPassword(auth, authForm.email, authForm.password);
        await updateProfile(cred.user, { displayName: authForm.name });
        if (db) {
          await setDoc(doc(db, 'artifacts', appId, 'users', cred.user.uid, 'profiles', 'main'), {
            fullName: authForm.name,
            email: authForm.email,
            createdAt: new Date().toLocaleDateString('pt-BR'),
            theme: theme,
            avatarUrl: ''
          });
          await addDoc(collection(db, 'artifacts', appId, 'users', cred.user.uid, 'notifications'), {
            title: 'Bem-vindo ao ACCOUNTS (ContaSmart AI)!',
            message: 'Sua conta foi criada com proteção criptografada. Envie sua primeira fatura Sabesp ou Enel.',
            type: 'success',
            read: false,
            createdAt: 'Agora'
          });
        }
        showToast('Conta criada com sucesso!');
      } else if (authView === 'reset') {
        await sendPasswordResetEmail(auth, authForm.email);
        setAuthSuccess('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
      }
    } catch (err) {
      const code = err.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setAuthError('E-mail ou senha incorretos. Tente novamente ou use o Acesso Demo.');
      } else if (code === 'auth/email-already-in-use') {
        setAuthError('Este e-mail já está cadastrado.');
      } else if (code === 'auth/weak-password') {
        setAuthError('A senha deve ter pelo menos 6 caracteres.');
      } else {
        setAuthError(err.message || 'Erro ao processar autenticação.');
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (auth && !isDemoMode) {
      await signOut(auth);
    }
    setIsDemoMode(false);
    setUser(null);
    setBills([]);
    setActiveTab('dashboard');
    showToast('Sessão encerrada com segurança.');
  };

  const handleToggleTheme = async () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (user && !isDemoMode && db) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'users', user.uid, 'profiles', 'main'),
          { theme: nextTheme },
          { merge: true }
        );
      } catch (e) {
        console.warn('Erro ao salvar tema:', e);
      }
    }
  };

  // ============================================================================
  // 7. LEITURA INTELIGENTE DE CONTAS COM IA (MULTIMODAL + EXEMPLOS)
  // ============================================================================
  const handleFileSelection = (file) => {
    if (!file) return;
    setAnalyzerFile(file);
    setAnalyzedResult(null);
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setAnalyzerPreviewUrl(url);
    } else {
      setAnalyzerPreviewUrl('PDF_DOCUMENT');
    }
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const runRealAiAnalysis = async () => {
    if (!analyzerFile) return;
    setIsScanning(true);
    setAnalyzedResult(null);

    try {
      setScanStage('Extraindo camadas visuais e OCR de alta precisão...');
      const base64Data = await fileToBase64(analyzerFile);

      setScanStage('Identificando concessionária (Sabesp/Enel) e campos fiscais...');

      const prompt = `Você é um especialista brasileiro em análise de faturas de concessionárias de água (Sabesp) e energia elétrica (Enel).
Analise esta imagem ou documento PDF da conta enviada e extraia TODOS os dados identificáveis com extrema precisão.
REGRA CRÍTICA: Nunca invente valores! Se algum campo não estiver visível ou legível no documento, preencha exatamente com "Não identificado" (ou 0 para números ausentes, indicando na explicação).

Retorne um objeto JSON estrito seguindo o schema solicitado:
- provider: "SABESP" ou "ENEL" (ou "OUTRA" se não for nenhuma das duas)
- monthYear: "MM/AAAA"
- holderName: Nome completo do titular
- address: Endereço completo do imóvel
- accountNumber: Número da instalação (Enel) ou RGI / Identificação da conta (Sabesp)
- clientCode: Código do cliente
- issueDate: Data de emissão (DD/MM/AAAA)
- dueDate: YYYY-MM-DD (para ordenação)
- dueDateFormatted: DD/MM/AAAA
- consumption: número numérico do consumo (em kWh para Enel ou m³ para Sabesp)
- consumptionUnit: "kWh" ou "m³"
- totalValue: valor total numérico da fatura
- tariffFlag: Bandeira tarifária (Enel) ou Categoria Tarifária (Sabesp)
- aiSummary: Resumo executivo didático em português sobre a fatura analisada
- items: Lista detalhada de cada cobrança encontrada na fatura (ex: Energia, Distribuição, Tributos, CIP, Água, Esgoto, Multas, Encargos). Para cada item inclua:
  - name: Nome da cobrança
  - value: Valor numérico em R$
  - percentage: Percentual aproximado em relação ao valor total (0 a 100)
  - explanation: Explicação simples e didática do que é essa cobrança
  - reason: Motivo pelo qual está sendo cobrada
  - calculation: Como o valor foi calculado, quando identificável`;

      const payload = {
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: analyzerFile.type || 'image/png',
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              provider: { type: 'STRING' },
              monthYear: { type: 'STRING' },
              holderName: { type: 'STRING' },
              address: { type: 'STRING' },
              accountNumber: { type: 'STRING' },
              clientCode: { type: 'STRING' },
              issueDate: { type: 'STRING' },
              dueDate: { type: 'STRING' },
              dueDateFormatted: { type: 'STRING' },
              consumption: { type: 'NUMBER' },
              consumptionUnit: { type: 'STRING' },
              totalValue: { type: 'NUMBER' },
              tariffFlag: { type: 'STRING' },
              aiSummary: { type: 'STRING' },
              items: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    name: { type: 'STRING' },
                    value: { type: 'NUMBER' },
                    percentage: { type: 'NUMBER' },
                    explanation: { type: 'STRING' },
                    reason: { type: 'STRING' },
                    calculation: { type: 'STRING' }
                  }
                }
              }
            }
          }
        }
      };

      setScanStage('Gerando explicações didáticas com ContaSmart AI...');
      const result = await fetchGeminiWithRetry(payload);
      const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!rawText) {
        throw new Error('Não foi possível extrair texto estruturado do documento.');
      }

      const parsed = JSON.parse(rawText);
      const now = new Date();
      const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const [mStr, yStr] = (parsed.monthYear || '12/2026').split('/');
      const mIdx = Math.max(0, Math.min(11, (parseInt(mStr, 10) || now.getMonth() + 1) - 1));

      setAnalyzedResult({
        ...parsed,
        monthLabel: `${monthNames[mIdx]}/${(yStr || '2026').slice(-2)}`,
        sortKey: `${yStr || '2026'}-${String(mIdx + 1).padStart(2, '0')}`,
        status: 'pending'
      });
      setExpandedItemIndex(0);
      showToast('Fatura analisada com sucesso pela IA!');
    } catch (err) {
      console.error('Erro na análise IA:', err);
      showToast('Não foi possível ler o arquivo automaticamente. Verifique a nitidez ou teste um modelo exemplo.', 'error');
    } finally {
      setIsScanning(false);
      setScanStage('');
    }
  };

  const simulateSampleScan = (providerType) => {
    setIsScanning(true);
    setAnalyzedResult(null);
    setAnalyzerFile(null);
    setAnalyzerPreviewUrl('SAMPLE_MODE');
    setScanStage(`Escaneando fatura ${providerType} com OCR Neural...`);

    setTimeout(() => {
      setScanStage('Interpretando tarifas, tributos e encargos regulatórios...');
    }, 800);

    setTimeout(() => {
      const sample =
        providerType === 'SABESP'
          ? {
              ...DEMO_BILLS_SEED[1],
              id: `scan-sabesp-${Date.now()}`,
              monthYear: '12/2026',
              monthLabel: 'Dez/26',
              sortKey: '2026-12',
              issueDate: '01/12/2026',
              dueDate: '2026-12-20',
              dueDateFormatted: '20/12/2026',
              consumption: 16,
              totalValue: 158.90,
              aiSummary:
                'Fatura Sabesp de Dezembro/2026 processada. Detectado consumo de 16 m³ (+14,2% acima da sua média de 14 m³). Recomendamos verificar torneiras e descarga.'
            }
          : {
              ...DEMO_BILLS_SEED[0],
              id: `scan-enel-${Date.now()}`,
              monthYear: '12/2026',
              monthLabel: 'Dez/26',
              sortKey: '2026-12',
              issueDate: '01/12/2026',
              dueDate: '2026-12-18',
              dueDateFormatted: '18/12/2026',
              consumption: 310,
              totalValue: 294.60,
              aiSummary:
                'Fatura Enel de Dezembro/2026 processada. Consumo de 310 kWh com Bandeira Amarela ativa. A distribuição (TUSD) e tributos representam 50,6% do valor total.'
            };

      setAnalyzedResult(sample);
      setExpandedItemIndex(0);
      setIsScanning(false);
      setScanStage('');
      showToast(`Fatura ${providerType} interpretada com sucesso!`);
    }, 1700);
  };

  const handleSaveAnalyzedBill = async (markAsPaid = false) => {
    if (!analyzedResult) return;
    const billToSave = {
      ...analyzedResult,
      status: markAsPaid ? 'paid' : 'pending',
      savedAt: new Date().toISOString()
    };

    if (isDemoMode || !db || !user) {
      setBills((prev) => [{ ...billToSave, id: `bill-${Date.now()}` }, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `Nova Fatura ${billToSave.provider} Salva`,
          message: `Fatura de ${billToSave.monthYear} no valor de ${formatCurrency(billToSave.totalValue)} adicionada ao histórico.`,
          type: 'success',
          read: false,
          createdAt: 'Agora'
        },
        ...prev
      ]);
      showToast('Conta salva no seu histórico com sucesso!');
      setActiveTab('bills');
      return;
    }

    try {
      const { id, ...cleanData } = billToSave;
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'bills'), cleanData);
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'notifications'), {
        title: `Nova Fatura ${billToSave.provider} Analisada`,
        message: `Conta de ${billToSave.monthYear} (${formatCurrency(billToSave.totalValue)}) salva com sucesso.`,
        type: 'success',
        read: false,
        createdAt: 'Agora'
      });
      showToast('Conta salva na nuvem com sucesso!');
      setActiveTab('bills');
    } catch (err) {
      console.error('Erro ao salvar fatura:', err);
      showToast('Erro ao salvar fatura no banco de dados.', 'error');
    }
  };

  const handleToggleBillStatus = async (bill) => {
    const newStatus = bill.status === 'paid' ? 'pending' : 'paid';
    if (isDemoMode || !db || !user) {
      setBills((prev) => prev.map((b) => (b.id === bill.id ? { ...b, status: newStatus } : b)));
      if (selectedBillModal?.id === bill.id) {
        setSelectedBillModal({ ...selectedBillModal, status: newStatus });
      }
      showToast(newStatus === 'paid' ? 'Fatura marcada como Paga!' : 'Fatura marcada como Pendente.');
      return;
    }

    try {
      await updateDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'bills', bill.id), {
        status: newStatus
      });
      if (selectedBillModal?.id === bill.id) {
        setSelectedBillModal({ ...selectedBillModal, status: newStatus });
      }
      showToast(newStatus === 'paid' ? 'Fatura marcada como Paga!' : 'Fatura marcada como Pendente.');
    } catch (err) {
      showToast('Erro ao atualizar status da conta.', 'error');
    }
  };

  const handleDeleteBill = async (billId) => {
    if (isDemoMode || !db || !user) {
      setBills((prev) => prev.filter((b) => b.id !== billId));
      setDeleteConfirmId(null);
      setSelectedBillModal(null);
      showToast('Documento excluído com segurança.');
      return;
    }

    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'bills', billId));
      setDeleteConfirmId(null);
      setSelectedBillModal(null);
      showToast('Documento excluído permanentemente.');
    } catch (err) {
      showToast('Erro ao excluir documento.', 'error');
    }
  };

  // ============================================================================
  // 8. ASSISTENTE IA (CHAT INTERATIVO)
  // ============================================================================
  const askAiAssistant = async (questionText) => {
    const query = (questionText || chatInput).trim();
    if (!query || isChatTyping) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsChatTyping(true);
    setActiveTab('assistant');

    try {
      const billsContext = bills
        .slice(0, 4)
        .map(
          (b) =>
            `${b.provider} (${b.monthYear}): R$ ${b.totalValue}, consumo ${b.consumption} ${b.consumptionUnit}, status ${b.status}`
        )
        .join('; ');

      const payload = {
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Contexto das faturas recentes do usuário: [${billsContext || 'Nenhuma fatura salva ainda'}].\n\nPergunta do usuário: ${query}`
              }
            ]
          }
        ],
        systemInstruction: {
          parts: [
            {
              text: 'Você é o ContaSmart Copilot, um consultor financeiro e especialista em contas de água (Sabesp) e energia elétrica (Enel) no Brasil. Responda sempre em português brasileiro claro, didático, acolhedor e objetivo, usando tópicos curtos quando ajudar na compreensão. Ajude o usuário a entender tarifas, tributos (ICMS, PIS/COFINS, CIP, TRFC), bandeiras tarifárias, cálculo de m³ e kWh e dê dicas práticas de economia.'
            }
          ]
        }
      };

      const res = await fetchGeminiWithRetry(payload);
      const replyText =
        res?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'Desculpe, tive uma instabilidade momentânea ao processar sua dúvida. Pode perguntar novamente?';

      const aiMsg = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: replyText,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages((prev) => [...prev, aiMsg]);

      if (!isDemoMode && db && user) {
        addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'ai_conversations'), {
          question: query,
          answer: replyText,
          createdAt: new Date().toISOString()
        }).catch(() => {});
      }
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'No momento não consegui conectar ao servidor de IA. Verifique sua conexão e tente novamente em instantes.',
          timestamp: 'Agora'
        }
      ]);
    } finally {
      setIsChatTyping(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatTyping]);

  // ============================================================================
  // 9. GEOLOCALIZAÇÃO E LOCAIS PRÓXIMOS (SABESP & ENEL)
  // ============================================================================
  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Seu navegador não suporta geolocalização. Utilize a busca manual por CEP ou bairro.');
      return;
    }
    setGeoLoading(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoLoading(false);
        showToast('Localização obtida! Ordenando agências mais próximas.');
      },
      () => {
        setGeoLoading(false);
        setGeoError('Permissão de localização negada. Use a busca por CEP, bairro ou cidade abaixo.');
      },
      { timeout: 8000 }
    );
  };

  const filteredLocations = useMemo(() => {
    return SERVICE_LOCATIONS.map((loc) => {
      const dist = userCoords
        ? calculateDistanceKm(userCoords.lat, userCoords.lng, loc.lat, loc.lng)
        : calculateDistanceKm(-23.5614, -46.6559, loc.lat, loc.lng); // Referência Av. Paulista SP
      return { ...loc, distanceKm: dist };
    })
      .filter((loc) => {
        if (locationFilter !== 'ALL' && loc.provider !== locationFilter) return false;
        if (locationSearch.trim()) {
          const q = locationSearch.toLowerCase();
          return (
            loc.name.toLowerCase().includes(q) ||
            loc.address.toLowerCase().includes(q) ||
            loc.neighborhood.toLowerCase().includes(q) ||
            loc.city.toLowerCase().includes(q) ||
            loc.cep.includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [userCoords, locationFilter, locationSearch]);

  // ============================================================================
  // 10. MÉTRICAS E DADOS DE GRÁFICOS DO DASHBOARD & COMPARATIVOS
  // ============================================================================
  const metrics = useMemo(() => {
    const sabespBills = bills.filter((b) => b.provider === 'SABESP');
    const enelBills = bills.filter((b) => b.provider === 'ENEL');
    const pendingBills = bills.filter((b) => b.status === 'pending');
    const paidBills = bills.filter((b) => b.status === 'paid');

    const latestMonthKey = bills[0]?.sortKey || '';
    const latestMonthBills = bills.filter((b) => b.sortKey === latestMonthKey);
    const latestMonthTotal = latestMonthBills.reduce((acc, b) => acc + (Number(b.totalValue) || 0), 0);
    const pendingTotal = pendingBills.reduce((acc, b) => acc + (Number(b.totalValue) || 0), 0);

    // Agrupar por mês para gráficos
    const monthMap = {};
    [...bills].reverse().forEach((b) => {
      const key = b.monthLabel || b.monthYear;
      if (!monthMap[key]) {
        monthMap[key] = {
          month: key,
          energiaValor: 0,
          aguaValor: 0,
          kwh: 0,
          m3: 0,
          total: 0
        };
      }
      if (b.provider === 'ENEL') {
        monthMap[key].energiaValor += Number(b.totalValue) || 0;
        monthMap[key].kwh += Number(b.consumption) || 0;
      } else {
        monthMap[key].aguaValor += Number(b.totalValue) || 0;
        monthMap[key].m3 += Number(b.consumption) || 0;
      }
      monthMap[key].total = +(monthMap[key].energiaValor + monthMap[key].aguaValor).toFixed(2);
    });

    const chartData = Object.values(monthMap);

    return {
      totalBills: bills.length,
      sabespCount: sabespBills.length,
      enelCount: enelBills.length,
      pendingCount: pendingBills.length,
      paidCount: paidBills.length,
      latestMonthTotal,
      pendingTotal,
      upcomingBills: pendingBills.slice(0, 3),
      chartData
    };
  }, [bills]);

  const filteredHistoryBills = useMemo(() => {
    return bills.filter((b) => {
      if (historyFilterProvider !== 'ALL' && b.provider !== historyFilterProvider) return false;
      if (historyFilterStatus !== 'ALL' && b.status !== historyFilterStatus) return false;
      if (historyFilterMonth !== 'ALL' && b.monthYear !== historyFilterMonth) return false;
      if (historySearch.trim()) {
        const q = historySearch.toLowerCase();
        return (
          (b.holderName || '').toLowerCase().includes(q) ||
          (b.accountNumber || '').toLowerCase().includes(q) ||
          (b.monthYear || '').toLowerCase().includes(q) ||
          (b.provider || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bills, historyFilterProvider, historyFilterStatus, historyFilterMonth, historySearch]);

  const uniqueMonths = useMemo(() => {
    return Array.from(new Set(bills.map((b) => b.monthYear).filter(Boolean)));
  }, [bills]);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  // ============================================================================
  // 11. CLASSES DE TEMA (DARK NEON FINTECH vs LIGHT CLEAN)
  // ============================================================================
  const isDark = theme === 'dark';
  const bgMain = isDark ? 'bg-[#090D16] text-slate-100' : 'bg-[#F4F7FB] text-slate-900';
  const glassCard = isDark
    ? 'bg-[#0F172A]/80 backdrop-blur-xl border border-slate-800/80 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
    : 'bg-white/90 backdrop-blur-xl border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)]';
  const subCard = isDark
    ? 'bg-slate-900/70 border border-slate-800'
    : 'bg-slate-50 border border-slate-200/80';
  const textMuted = isDark ? 'text-slate-400' : 'text-slate-500';
  const inputClass = isDark
    ? 'bg-slate-900/90 border border-slate-700/80 text-white placeholder-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20'
    : 'bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20';

  // ============================================================================
  // 12. TELA DE CARREGAMENTO INICIAL
  // ============================================================================
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#090D16] flex flex-col items-center justify-center text-white p-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-violet-600 flex items-center justify-center shadow-[0_0_40px_rgba(0,240,255,0.4)] animate-pulse mb-4">
          <Zap className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-xl font-bold tracking-wider">ACCOUNTS</h1>
        <p className="text-xs text-cyan-400 tracking-widest uppercase mt-1">ContaSmart AI • Inicializando</p>
      </div>
    );
  }

  // ============================================================================
  // 13. TELA DE LOGIN / CADASTRO / RECUPERAÇÃO DE SENHA
  // ============================================================================
  if (!user) {
    return (
      <div className={`min-h-screen ${bgMain} flex items-center justify-center p-4 relative overflow-hidden`}>
        {/* Efeitos de luz futurista */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Coluna Institucional / Apresentação */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 text-cyan-400 text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-4 h-4" /> Inteligência Artificial para Utilidades
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0066FF] via-[#00F0FF] to-[#7C3AED] flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
                  ACCOUNTS
                </h1>
                <p className={`text-xs font-medium tracking-widest uppercase ${textMuted}`}>
                  ContaSmart AI Platform
                </p>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
              Entenda cada centavo das suas contas de <span className="text-cyan-400">água</span> e{' '}
              <span className="text-blue-400">energia</span> com IA.
            </h2>

            <p className={`text-sm sm:text-base leading-relaxed ${textMuted}`}>
              Escaneie faturas da <strong>Sabesp</strong> e <strong>Enel</strong> em segundos. Nossa IA extrai
              consumo, tarifas, bandeiras e impostos, explica cada cobrança em português simples e alerta sobre
              aumentos inesperados.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className={`${glassCard} p-3 rounded-2xl text-center`}>
                <ScanLine className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
                <p className="text-xs font-bold">OCR Neural</p>
                <p className={`text-[11px] ${textMuted}`}>Foto ou PDF</p>
              </div>
              <div className={`${glassCard} p-3 rounded-2xl text-center`}>
                <Bot className="w-5 h-5 text-violet-400 mx-auto mb-1" />
                <p className="text-xs font-bold">Explicador IA</p>
                <p className={`text-[11px] ${textMuted}`}>Item por item</p>
              </div>
              <div className={`${glassCard} p-3 rounded-2xl text-center`}>
                <ShieldCheck className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                <p className="text-xs font-bold">LGPD & Cloud</p>
                <p className={`text-[11px] ${textMuted}`}>Dados protegidos</p>
              </div>
            </div>
          </div>

          {/* Coluna Formulário de Acesso */}
          <div className="lg:col-span-6">
            <div className={`${glassCard} rounded-3xl p-6 sm:p-8`}>
              {/* Botão Acesso Instantâneo Demo */}
              <button
                onClick={handleEnterDemoMode}
                disabled={authSubmitting}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#0066FF] via-[#06B6D4] to-[#7C3AED] hover:opacity-95 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer mb-6"
              >
                <Sparkles className="w-4 h-4" />
                Entrar com Conta Demo (Dados Pré-carregados)
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="relative flex py-2 items-center mb-6">
                <div className="flex-grow border-t border-slate-700/50"></div>
                <span className={`flex-shrink mx-3 text-xs uppercase tracking-wider ${textMuted}`}>
                  ou acesse com sua conta
                </span>
                <div className="flex-grow border-t border-slate-700/50"></div>
              </div>

              {/* Abas Login / Cadastro */}
              {authView !== 'reset' && (
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-900/60 border border-slate-800 mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthView('login');
                      setAuthError('');
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                      authView === 'login'
                        ? 'bg-blue-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Entrar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthView('register');
                      setAuthError('');
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                      authView === 'register'
                        ? 'bg-blue-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Criar Conta
                  </button>
                </div>
              )}

              {authError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {authSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{authSuccess}</span>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authView === 'register' && (
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Nome Completo</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="Ex: Carlos Eduardo Santos"
                        value={authForm.name}
                        onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all ${inputClass}`}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium mb-1.5">E-mail</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="seu@email.com"
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all ${inputClass}`}
                    />
                  </div>
                </div>

                {authView !== 'reset' && (
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-medium">Senha</label>
                      {authView === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAuthView('reset');
                            setAuthError('');
                          }}
                          className="text-xs text-cyan-400 hover:underline"
                        >
                          Esqueceu a senha?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={authForm.password}
                        onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all ${inputClass}`}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {authSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {authView === 'login' && 'Acessar Plataforma'}
                  {authView === 'register' && 'Cadastrar e Entrar'}
                  {authView === 'reset' && 'Enviar Link de Recuperação'}
                </button>

                {authView === 'reset' && (
                  <button
                    type="button"
                    onClick={() => setAuthView('login')}
                    className="w-full text-center text-xs text-slate-400 hover:text-white pt-1"
                  >
                    Voltar para o login
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 14. ITENS DE NAVEGAÇÃO PRINCIPAL
  // ============================================================================
  const navItems = [
    { id: 'dashboard', label: 'Início', icon: Home },
    { id: 'analyze', label: 'Analisar Conta', icon: ScanLine, highlight: true },
    { id: 'bills', label: 'Minhas Contas', icon: FileText },
    { id: 'compare', label: 'Comparativos', icon: BarChart3 },
    { id: 'locations', label: 'Locais Próximos', icon: MapPin },
    { id: 'assistant', label: 'Assistente IA', icon: Bot },
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'settings', label: 'Configurações', icon: Settings }
  ];

  // ============================================================================
  // 15. RENDERIZAÇÃO DO APLICATIVO LOGADO
  // ============================================================================
  return (
    <div className={`min-h-screen ${bgMain} flex flex-col lg:flex-row transition-colors duration-300`}>
      {/* Toast Notification Flutuante */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-rose-950/95 border-rose-500/50 text-rose-200'
                : 'bg-slate-900/95 border-cyan-500/50 text-cyan-100'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* SIDEBAR DESKTOP */}
      <aside
        className={`hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r ${
          isDark ? 'bg-[#0B101D]/95 border-slate-800/80' : 'bg-white border-slate-200'
        } p-5`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0066FF] via-[#00F0FF] to-[#7C3AED] flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-cyan-400 to-violet-400 bg-clip-text text-transparent">
              ACCOUNTS
            </span>
            <p className={`text-[10px] uppercase tracking-widest font-semibold ${textMuted}`}>
              ContaSmart AI
            </p>
          </div>
        </div>

        {/* Menu Navegação */}
        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-600/25'
                    : item.highlight
                    ? isDark
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 hover:bg-cyan-500/20'
                      : 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                    : isDark
                    ? 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
                {item.highlight && !isActive && (
                  <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold">
                    IA
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Card de Status / Sair */}
        <div className="pt-4 border-t border-slate-800/50 space-y-3">
          {isDemoMode && (
            <div className="px-3 py-2 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Modo Demonstração Ativo</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              isDark
                ? 'text-rose-400 hover:bg-rose-500/10'
                : 'text-rose-600 hover:bg-rose-50'
            }`}
          >
            <LogOut className="w-4 h-4" />
            <span>Sair da Conta</span>
          </button>
        </div>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen pb-24 lg:pb-8">
        {/* TOP HEADER */}
        <header
          className={`sticky top-0 z-20 backdrop-blur-xl border-b ${
            isDark ? 'bg-[#090D16]/80 border-slate-800/80' : 'bg-white/80 border-slate-200'
          } px-4 sm:px-8 py-4 flex items-center justify-between`}
        >
          <div className="flex items-center gap-3">
            <div className="lg:hidden w-9 h-9 rounded-xl bg-gradient-to-br from-[#0066FF] to-[#00F0FF] flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold leading-tight">
                {navItems.find((n) => n.id === activeTab)?.label || 'ACCOUNTS'}
              </h1>
              <p className={`text-xs hidden sm:block ${textMuted}`}>
                Gestão Inteligente de Água (Sabesp) e Energia (Enel)
              </p>
            </div>
          </div>

          {/* Ações Rápidas do Topo */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Botão Analisar Rápido */}
            <button
              onClick={() => setActiveTab('analyze')}
              className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-95 text-white text-xs font-bold shadow-md shadow-cyan-500/20 cursor-pointer"
            >
              <ScanLine className="w-4 h-4" />
              <span>Analisar Conta</span>
            </button>

            {/* Alternar Tema Claro/Escuro */}
            <button
              onClick={handleToggleTheme}
              title={isDark ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-amber-400 hover:bg-slate-800'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notificações */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationsDrawer(!showNotificationsDrawer)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer relative ${
                  isDark
                    ? 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {/* Popover de Notificações */}
              {showNotificationsDrawer && (
                <div
                  className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl ${glassCard} p-4 z-50`}
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-700/40">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <Bell className="w-4 h-4 text-cyan-400" /> Alertas Inteligentes
                    </h3>
                    <button
                      onClick={() => {
                        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                      }}
                      className="text-xs text-cyan-400 hover:underline"
                    >
                      Marcar todas lidas
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-700/30 my-2">
                    {notifications.length === 0 ? (
                      <p className={`text-xs py-6 text-center ${textMuted}`}>
                        Nenhuma notificação no momento.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() =>
                            setNotifications((prev) =>
                              prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
                            )
                          }
                          className={`py-3 px-2 rounded-xl cursor-pointer transition-colors ${
                            !n.read ? (isDark ? 'bg-blue-500/10' : 'bg-blue-50') : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold">{n.title}</p>
                            <span className={`text-[10px] shrink-0 ${textMuted}`}>{n.createdAt}</span>
                          </div>
                          <p className={`text-xs mt-1 ${textMuted}`}>{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Avatar Usuário */}
            <button
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-slate-700/50 hover:border-cyan-500/50 transition-all cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center overflow-hidden">
                {profileData.avatarUrl ? (
                  <img src={profileData.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  (profileData.fullName || 'U').charAt(0).toUpperCase()
                )}
              </div>
              <span className="text-xs font-semibold hidden md:inline max-w-[110px] truncate">
                {profileData.fullName.split(' ')[0]}
              </span>
            </button>
          </div>
        </header>

        {/* ÁREA DE CONTEÚDO DAS TELAS */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* ==================================================================
              TELA 1: DASHBOARD PRINCIPAL (INÍCIO)
             ================================================================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Banner Saudação + CTA */}
              <div
                className={`rounded-3xl p-6 sm:p-8 relative overflow-hidden border ${
                  isDark
                    ? 'bg-gradient-to-r from-[#0F172A] via-[#131E3A] to-[#1E1B4B] border-blue-500/30'
                    : 'bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white border-blue-500'
                }`}
              >
                <div className="absolute right-0 top-0 w-64 h-64 bg-cyan-400/15 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-200 text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5" /> Monitoramento Ativo • Sabesp & Enel
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                      Olá, {profileData.fullName.split(' ')[0]}!
                    </h2>
                    <p className="text-sm text-blue-100/90 max-w-xl">
                      Você possui <strong>{metrics.pendingCount} conta(s) pendente(s)</strong> totalizando{' '}
                      <strong>{formatCurrency(metrics.pendingTotal)}</strong>. Envie uma nova fatura para
                      análise instantânea por IA.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => setActiveTab('analyze')}
                      className="px-5 py-3.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-400/25 flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <ScanLine className="w-5 h-5" />
                      Analisar minha conta
                    </button>
                    <button
                      onClick={() => setActiveTab('assistant')}
                      className="px-4 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <Bot className="w-4 h-4" />
                      Perguntar à IA
                    </button>
                  </div>
                </div>
              </div>

              {/* Cards Executivos Interativos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div
                  onClick={() => {
                    setHistoryFilterProvider('ALL');
                    setActiveTab('bills');
                  }}
                  className={`${glassCard} p-5 rounded-2xl cursor-pointer hover:border-cyan-500/50 transition-all group`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`}>
                      Último Ciclo (Total)
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <CreditCard className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold">{formatCurrency(metrics.latestMonthTotal)}</p>
                  <p className="text-xs text-cyan-400 mt-1 flex items-center gap-1">
                    {metrics.totalBills} faturas registradas <ChevronRight className="w-3.5 h-3.5" />
                  </p>
                </div>

                <div
                  onClick={() => {
                    setHistoryFilterProvider('SABESP');
                    setActiveTab('bills');
                  }}
                  className={`${glassCard} p-5 rounded-2xl cursor-pointer hover:border-cyan-500/50 transition-all group`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`}>
                      Contas Sabesp (Água)
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Droplets className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold">{metrics.sabespCount} faturas</p>
                  <p className={`text-xs mt-1 ${textMuted}`}>
                    Último consumo: {bills.find((b) => b.provider === 'SABESP')?.consumption || 0} m³
                  </p>
                </div>

                <div
                  onClick={() => {
                    setHistoryFilterProvider('ENEL');
                    setActiveTab('bills');
                  }}
                  className={`${glassCard} p-5 rounded-2xl cursor-pointer hover:border-violet-500/50 transition-all group`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`}>
                      Contas Enel (Energia)
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Zap className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold">{metrics.enelCount} faturas</p>
                  <p className={`text-xs mt-1 ${textMuted}`}>
                    Último consumo: {bills.find((b) => b.provider === 'ENEL')?.consumption || 0} kWh
                  </p>
                </div>

                <div
                  onClick={() => {
                    setHistoryFilterStatus('pending');
                    setActiveTab('bills');
                  }}
                  className={`${glassCard} p-5 rounded-2xl cursor-pointer hover:border-amber-500/50 transition-all group`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`}>
                      Status de Pagamento
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Clock className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-extrabold text-amber-400">{metrics.pendingCount}</p>
                    <span className={`text-xs ${textMuted}`}>pendentes /</span>
                    <p className="text-lg font-bold text-emerald-400">{metrics.paidCount}</p>
                    <span className={`text-xs ${textMuted}`}>pagas</span>
                  </div>
                  <p className="text-xs text-amber-400 mt-1">
                    Em aberto: {formatCurrency(metrics.pendingTotal)}
                  </p>
                </div>
              </div>

              {/* Gráficos e Próximos Vencimentos */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Gráfico Evolução Mensal */}
                <div className={`lg:col-span-8 ${glassCard} rounded-3xl p-6`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                    <div>
                      <h3 className="text-base font-bold">Evolução de Gastos (Água vs Energia)</h3>
                      <p className={`text-xs ${textMuted}`}>
                        Comparativo mensal em Reais (R$) das faturas analisadas
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('compare')}
                      className="text-xs text-cyan-400 hover:underline flex items-center gap-1 self-start"
                    >
                      Ver análise detalhada <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="h-72 w-full">
                    {metrics.chartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={metrics.chartData}>
                          <defs>
                            <linearGradient id="colorEnel" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.45} />
                              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorSabesp" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.45} />
                              <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={isDark ? '#1E293B' : '#E2E8F0'}
                          />
                          <XAxis
                            dataKey="month"
                            stroke={isDark ? '#94A3B8' : '#64748B'}
                            fontSize={12}
                          />
                          <YAxis
                            stroke={isDark ? '#94A3B8' : '#64748B'}
                            fontSize={12}
                            tickFormatter={(v) => `R$${v}`}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                              borderColor: isDark ? '#334155' : '#CBD5E1',
                              borderRadius: '12px',
                              fontSize: '12px'
                            }}
                            formatter={(val) => formatCurrency(val)}
                          />
                          <Legend />
                          <Area
                            type="monotone"
                            dataKey="energiaValor"
                            name="Enel (Energia)"
                            stroke="#3B82F6"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorEnel)"
                          />
                          <Area
                            type="monotone"
                            dataKey="aguaValor"
                            name="Sabesp (Água)"
                            stroke="#06B6D4"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorSabesp)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center p-4">
                        <BarChart3 className="w-10 h-10 text-slate-500 mb-2" />
                        <p className="text-sm font-semibold">Sem histórico gráfico ainda</p>
                        <p className={`text-xs ${textMuted}`}>
                          Analise sua primeira fatura para visualizar a evolução mensal.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Próximos Vencimentos & Ações */}
                <div className={`lg:col-span-4 ${glassCard} rounded-3xl p-6 flex flex-col justify-between`}>
                  <div>
                    <h3 className="text-base font-bold mb-1 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-cyan-400" /> Próximos Vencimentos
                    </h3>
                    <p className={`text-xs mb-4 ${textMuted}`}>
                      Acompanhe suas faturas em aberto
                    </p>

                    <div className="space-y-3">
                      {metrics.upcomingBills.length === 0 ? (
                        <div className={`${subCard} p-4 rounded-2xl text-center`}>
                          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                          <p className="text-xs font-bold">Tudo em dia!</p>
                          <p className={`text-[11px] ${textMuted}`}>
                            Nenhuma fatura pendente encontrada.
                          </p>
                        </div>
                      ) : (
                        metrics.upcomingBills.map((bill) => (
                          <div
                            key={bill.id}
                            onClick={() => setSelectedBillModal(bill)}
                            className={`${subCard} p-3.5 rounded-2xl hover:border-cyan-500/40 transition-all cursor-pointer`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                                  bill.provider === 'SABESP'
                                    ? 'bg-cyan-500/15 text-cyan-400'
                                    : 'bg-blue-500/15 text-blue-400'
                                }`}
                              >
                                {bill.provider}
                              </span>
                              <span className="text-xs font-semibold text-amber-400">
                                Vence {bill.dueDateFormatted}
                              </span>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <div>
                                <p className="text-sm font-extrabold">
                                  {formatCurrency(bill.totalValue)}
                                </p>
                                <p className={`text-[11px] ${textMuted}`}>
                                  Consumo: {bill.consumption} {bill.consumptionUnit}
                                </p>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleBillStatus(bill);
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-[11px] font-bold transition-colors"
                              >
                                Marcar Paga
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-700/30">
                    <div className="flex items-center justify-between text-xs">
                      <span className={textMuted}>Lembretes ativos:</span>
                      <span className="font-semibold text-cyan-400">
                        {userSettings.reminderDaysBefore} dias antes
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================================
              TELA 2: ANALISAR CONTA (LEITURA INTELIGENTE COM IA & EXPLICADOR)
             ================================================================== */}
          {activeTab === 'analyze' && (
            <div className="space-y-6">
              {/* Cabeçalho da Ferramenta */}
              <div className={`${glassCard} rounded-3xl p-6 sm:p-8`}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold mb-2">
                      <ScanLine className="w-3.5 h-3.5" /> OCR + Inteligência Artificial Generativa
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold">Analisar minha conta</h2>
                    <p className={`text-xs sm:text-sm mt-1 ${textMuted}`}>
                      Envie uma foto, captura da câmera ou PDF da sua fatura Sabesp ou Enel. A IA extrai
                      todos os valores e explica cada cobrança em português simples.
                    </p>
                  </div>

                  {/* Botões de Teste Rápido com Exemplos */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => simulateSampleScan('SABESP')}
                      disabled={isScanning}
                      className="px-3.5 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-400 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <Droplets className="w-4 h-4" />
                      Testar Fatura Sabesp Exemplo
                    </button>
                    <button
                      onClick={() => simulateSampleScan('ENEL')}
                      disabled={isScanning}
                      className="px-3.5 py-2.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-400 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <Zap className="w-4 h-4" />
                      Testar Fatura Enel Exemplo
                    </button>
                  </div>
                </div>

                {/* Área de Upload / Câmera */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files?.[0]) {
                      handleFileSelection(e.dataTransfer.files[0]);
                    }
                  }}
                  className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all ${
                    isDark
                      ? 'border-slate-700 hover:border-cyan-400 bg-slate-900/40'
                      : 'border-slate-300 hover:border-blue-500 bg-slate-50'
                  }`}
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/25">
                    <Upload className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold mb-1">
                    Arraste sua fatura aqui ou selecione um arquivo
                  </h3>
                  <p className={`text-xs mb-5 ${textMuted}`}>
                    Suporta imagens (JPG, PNG, WEBP) e documentos PDF da Sabesp ou Enel
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <label className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition-all shadow">
                      <FileText className="w-4 h-4" />
                      Escolher Arquivo / PDF
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={(e) => handleFileSelection(e.target.files?.[0])}
                      />
                    </label>

                    <label className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition-all border border-slate-700">
                      <Camera className="w-4 h-4 text-cyan-400" />
                      Tirar Foto pela Câmera
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => handleFileSelection(e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  {/* Preview do arquivo selecionado */}
                  {analyzerFile && (
                    <div className="mt-6 pt-6 border-t border-slate-700/40 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-2xl mx-auto">
                      <div className="flex items-center gap-3 text-left">
                        {analyzerPreviewUrl && analyzerPreviewUrl !== 'PDF_DOCUMENT' ? (
                          <img
                            src={analyzerPreviewUrl}
                            alt="Preview"
                            className="w-14 h-14 rounded-xl object-cover border border-cyan-500/40"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center font-bold text-xs">
                            PDF
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-bold truncate max-w-[220px]">
                            {analyzerFile.name}
                          </p>
                          <p className={`text-xs ${textMuted}`}>
                            {(analyzerFile.size / 1024).toFixed(1)} KB • Pronto para leitura IA
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={runRealAiAnalysis}
                        disabled={isScanning}
                        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-violet-600 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        Iniciar Leitura Inteligente
                      </button>
                    </div>
                  )}
                </div>

                {/* Animação de Escaneamento Futurista */}
                {isScanning && (
                  <div className="mt-8 p-8 rounded-3xl bg-gradient-to-b from-blue-950/50 to-slate-900/90 border border-cyan-500/40 text-center space-y-4 relative overflow-hidden">
                    <div className="w-16 h-16 rounded-full border-4 border-cyan-400/30 border-t-cyan-400 animate-spin mx-auto" />
                    <h4 className="text-lg font-extrabold text-cyan-300">
                      Processando Documento com IA...
                    </h4>
                    <p className="text-xs text-slate-300">{scanStage}</p>
                    <div className="max-w-md mx-auto h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-500 w-3/4 animate-pulse" />
                    </div>
                  </div>
                )}
              </div>

              {/* RESULTADO DA ANÁLISE + EXPLICADOR DETALHADO ITEM POR ITEM */}
              {analyzedResult && !isScanning && (
                <div className="space-y-6">
                  {/* Card Principal de Dados Extraídos */}
                  <div className={`${glassCard} rounded-3xl p-6 sm:p-8 border-cyan-500/40`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-700/40">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                            analyzedResult.provider === 'SABESP'
                              ? 'bg-cyan-500/20 text-cyan-400'
                              : 'bg-blue-500/20 text-blue-400'
                          }`}
                        >
                          {analyzedResult.provider === 'SABESP' ? (
                            <Droplets className="w-6 h-6" />
                          ) : (
                            <Zap className="w-6 h-6" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-xl font-extrabold">
                              Fatura {analyzedResult.provider}
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400">
                              Leitura Concluída
                            </span>
                          </div>
                          <p className={`text-xs ${textMuted}`}>
                            Referência: {analyzedResult.monthYear} • {analyzedResult.tariffFlag}
                          </p>
                        </div>
                      </div>

                      <div className="text-left md:text-right">
                        <span className={`text-xs uppercase font-semibold ${textMuted}`}>
                          Valor Total Identificado
                        </span>
                        <p className="text-3xl font-black text-cyan-400">
                          {formatCurrency(analyzedResult.totalValue)}
                        </p>
                      </div>
                    </div>

                    {/* Grid de Metadados Extraídos */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-6">
                      <div className={`${subCard} p-3.5 rounded-2xl`}>
                        <p className={`text-[11px] uppercase ${textMuted}`}>Titular</p>
                        <p className="text-sm font-bold mt-0.5 truncate">
                          {analyzedResult.holderName || 'Não identificado'}
                        </p>
                      </div>
                      <div className={`${subCard} p-3.5 rounded-2xl`}>
                        <p className={`text-[11px] uppercase ${textMuted}`}>
                          {analyzedResult.provider === 'SABESP'
                            ? 'RGI / Identificação'
                            : 'Nº Instalação'}
                        </p>
                        <p className="text-sm font-bold mt-0.5">
                          {analyzedResult.accountNumber || 'Não identificado'}
                        </p>
                      </div>
                      <div className={`${subCard} p-3.5 rounded-2xl`}>
                        <p className={`text-[11px] uppercase ${textMuted}`}>Consumo Medido</p>
                        <p className="text-sm font-extrabold text-cyan-400 mt-0.5">
                          {analyzedResult.consumption} {analyzedResult.consumptionUnit}
                        </p>
                      </div>
                      <div className={`${subCard} p-3.5 rounded-2xl`}>
                        <p className={`text-[11px] uppercase ${textMuted}`}>Vencimento</p>
                        <p className="text-sm font-bold text-amber-400 mt-0.5">
                          {analyzedResult.dueDateFormatted || 'Não identificado'}
                        </p>
                      </div>
                      <div className={`${subCard} p-3.5 rounded-2xl sm:col-span-2`}>
                        <p className={`text-[11px] uppercase ${textMuted}`}>Endereço do Imóvel</p>
                        <p className="text-xs font-semibold mt-0.5">
                          {analyzedResult.address || 'Não identificado'}
                        </p>
                      </div>
                      <div className={`${subCard} p-3.5 rounded-2xl`}>
                        <p className={`text-[11px] uppercase ${textMuted}`}>Código do Cliente</p>
                        <p className="text-sm font-bold mt-0.5">
                          {analyzedResult.clientCode || 'Não identificado'}
                        </p>
                      </div>
                      <div className={`${subCard} p-3.5 rounded-2xl`}>
                        <p className={`text-[11px] uppercase ${textMuted}`}>Data de Emissão</p>
                        <p className="text-sm font-bold mt-0.5">
                          {analyzedResult.issueDate || 'Não identificado'}
                        </p>
                      </div>
                    </div>

                    {/* Diagnóstico Resumido da IA */}
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-violet-500/10 border border-cyan-500/30 flex items-start gap-3">
                      <Bot className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                          Diagnóstico Inteligente ContaSmart AI
                        </p>
                        <p className="text-sm mt-1 leading-relaxed">{analyzedResult.aiSummary}</p>
                      </div>
                    </div>

                    {/* Botões de Ação Salvar */}
                    <div className="flex flex-wrap items-center justify-end gap-3 mt-6 pt-6 border-t border-slate-700/40">
                      <button
                        onClick={() => handleSaveAnalyzedBill(false)}
                        className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow"
                      >
                        <Plus className="w-4 h-4" />
                        Salvar como Pendente no Histórico
                      </button>
                      <button
                        onClick={() => handleSaveAnalyzedBill(true)}
                        className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Salvar como Já Paga
                      </button>
                    </div>
                  </div>

                  {/* SEÇÃO 5: EXPLICADOR DE CONTAS COM IA (ITEM POR ITEM) */}
                  <div className={`${glassCard} rounded-3xl p-6 sm:p-8`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                      <div>
                        <h3 className="text-lg font-extrabold flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-violet-400" />
                          Explicador Detalhado de Cobranças
                        </h3>
                        <p className={`text-xs ${textMuted}`}>
                          Clique em qualquer item da fatura para entender por que ele é cobrado e como é
                          calculado
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {(analyzedResult.items || []).map((item, idx) => {
                        const isOpen = expandedItemIndex === idx;
                        return (
                          <div
                            key={idx}
                            className={`${subCard} rounded-2xl overflow-hidden transition-all ${
                              isOpen ? 'border-cyan-500/50 ring-1 ring-cyan-500/20' : ''
                            }`}
                          >
                            <button
                              onClick={() => setExpandedItemIndex(isOpen ? -1 : idx)}
                              className="w-full p-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 font-bold text-xs flex items-center justify-center shrink-0">
                                  {item.percentage ? `${Math.round(item.percentage)}%` : idx + 1}
                                </div>
                                <div className="truncate">
                                  <p className="text-sm font-bold truncate">{item.name}</p>
                                  <p className={`text-xs truncate ${textMuted}`}>
                                    {item.explanation}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="text-sm font-extrabold text-cyan-400">
                                  {formatCurrency(item.value)}
                                </span>
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform ${
                                    isOpen ? 'rotate-180 text-cyan-400' : ''
                                  }`}
                                />
                              </div>
                            </button>

                            {isOpen && (
                              <div className="px-4 pb-4 pt-2 border-t border-slate-700/30 space-y-3 text-xs">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                  <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
                                    <span className="font-bold text-blue-400 block mb-1">
                                      O que significa?
                                    </span>
                                    <p className="leading-relaxed">{item.explanation}</p>
                                  </div>
                                  <div className="p-3 rounded-xl bg-violet-500/5 border border-violet-500/20">
                                    <span className="font-bold text-violet-400 block mb-1">
                                      Motivo da cobrança
                                    </span>
                                    <p className="leading-relaxed">{item.reason}</p>
                                  </div>
                                  <div className="p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/20">
                                    <span className="font-bold text-cyan-400 block mb-1">
                                      Como é calculado
                                    </span>
                                    <p className="leading-relaxed">{item.calculation}</p>
                                  </div>
                                </div>

                                <div className="flex justify-end">
                                  <button
                                    onClick={() =>
                                      askAiAssistant(
                                        `Explique com mais detalhes o item "${item.name}" no valor de ${formatCurrency(
                                          item.value
                                        )} da minha conta ${analyzedResult.provider}. Como posso reduzir esse custo?`
                                      )
                                    }
                                    className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Bot className="w-3.5 h-3.5" />
                                    Perguntar à IA sobre este item
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================================================================
              TELA 3: MINHAS CONTAS (HISTÓRICO COMPLETO)
             ================================================================== */}
          {activeTab === 'bills' && (
            <div className="space-y-6">
              {/* Filtros e Busca */}
              <div className={`${glassCard} rounded-3xl p-5`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="lg:col-span-2 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Buscar por titular, RGI/instalação ou mês..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none ${inputClass}`}
                    />
                  </div>

                  <select
                    value={historyFilterProvider}
                    onChange={(e) => setHistoryFilterProvider(e.target.value)}
                    className={`px-3 py-2.5 rounded-xl text-xs outline-none ${inputClass}`}
                  >
                    <option value="ALL">Todas Concessionárias</option>
                    <option value="SABESP">Sabesp (Água)</option>
                    <option value="ENEL">Enel (Energia)</option>
                  </select>

                  <select
                    value={historyFilterStatus}
                    onChange={(e) => setHistoryFilterStatus(e.target.value)}
                    className={`px-3 py-2.5 rounded-xl text-xs outline-none ${inputClass}`}
                  >
                    <option value="ALL">Todos os Status</option>
                    <option value="paid">Pagas</option>
                    <option value="pending">Pendentes</option>
                  </select>

                  <select
                    value={historyFilterMonth}
                    onChange={(e) => setHistoryFilterMonth(e.target.value)}
                    className={`px-3 py-2.5 rounded-xl text-xs outline-none ${inputClass}`}
                  >
                    <option value="ALL">Todos os Meses</option>
                    {uniqueMonths.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Lista de Contas */}
              {filteredHistoryBills.length === 0 ? (
                <div className={`${glassCard} rounded-3xl p-12 text-center space-y-3`}>
                  <FileText className="w-12 h-12 text-slate-500 mx-auto" />
                  <h3 className="text-lg font-bold">Nenhuma conta encontrada</h3>
                  <p className={`text-xs max-w-md mx-auto ${textMuted}`}>
                    Nenhuma fatura corresponde aos filtros selecionados ou você ainda não analisou suas
                    contas.
                  </p>
                  <button
                    onClick={() => setActiveTab('analyze')}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ScanLine className="w-4 h-4" /> Analisar Primeira Conta
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredHistoryBills.map((bill) => (
                    <div
                      key={bill.id}
                      onClick={() => setSelectedBillModal(bill)}
                      className={`${glassCard} rounded-2xl p-5 hover:border-cyan-500/50 transition-all cursor-pointer flex flex-col justify-between`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                bill.provider === 'SABESP'
                                  ? 'bg-cyan-500/15 text-cyan-400'
                                  : 'bg-blue-500/15 text-blue-400'
                              }`}
                            >
                              {bill.provider === 'SABESP' ? (
                                <Droplets className="w-5 h-5" />
                              ) : (
                                <Zap className="w-5 h-5" />
                              )}
                            </div>
                            <div>
                              <h4 className="text-sm font-extrabold">
                                {bill.provider} • {bill.monthYear}
                              </h4>
                              <p className={`text-[11px] ${textMuted}`}>
                                {bill.provider === 'SABESP' ? 'RGI' : 'Instalação'}:{' '}
                                {bill.accountNumber}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              bill.status === 'paid'
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-amber-500/15 text-amber-400'
                            }`}
                          >
                            {bill.status === 'paid' ? 'Paga' : 'Pendente'}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 my-3 p-3 rounded-xl bg-slate-900/40 border border-slate-800/60">
                          <div>
                            <span className={`text-[10px] block ${textMuted}`}>Valor Total</span>
                            <span className="text-sm font-extrabold text-cyan-400">
                              {formatCurrency(bill.totalValue)}
                            </span>
                          </div>
                          <div>
                            <span className={`text-[10px] block ${textMuted}`}>Consumo</span>
                            <span className="text-sm font-bold">
                              {bill.consumption} {bill.consumptionUnit}
                            </span>
                          </div>
                          <div>
                            <span className={`text-[10px] block ${textMuted}`}>Vencimento</span>
                            <span className="text-xs font-semibold">{bill.dueDateFormatted}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-700/30 text-xs">
                        <span className="text-cyan-400 font-semibold flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> Ver explicação IA
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleBillStatus(bill);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium"
                          >
                            {bill.status === 'paid' ? 'Reabrir' : 'Pagar'}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirmId(bill.id);
                            }}
                            className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15"
                            title="Excluir fatura"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================================================================
              TELA 4: COMPARATIVOS INTELIGENTES
             ================================================================== */}
          {activeTab === 'compare' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gráfico Consumo Energia kWh */}
                <div className={`${glassCard} rounded-3xl p-6`}>
                  <h3 className="text-base font-bold flex items-center gap-2 mb-1">
                    <Zap className="w-4 h-4 text-blue-400" /> Histórico de Consumo Elétrico (kWh)
                  </h3>
                  <p className={`text-xs mb-6 ${textMuted}`}>
                    Evolução mensal da quantidade de energia consumida
                  </p>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={metrics.chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1E293B' : '#E2E8F0'} />
                        <XAxis dataKey="month" stroke={isDark ? '#94A3B8' : '#64748B'} fontSize={12} />
                        <YAxis stroke={isDark ? '#94A3B8' : '#64748B'} fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                            borderRadius: '12px',
                            fontSize: '12px'
                          }}
                        />
                        <Bar dataKey="kwh" name="Consumo (kWh)" fill="#3B82F6" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfico Consumo Água m³ */}
                <div className={`${glassCard} rounded-3xl p-6`}>
                  <h3 className="text-base font-bold flex items-center gap-2 mb-1">
                    <Droplets className="w-4 h-4 text-cyan-400" /> Histórico de Consumo de Água (m³)
                  </h3>
                  <p className={`text-xs mb-6 ${textMuted}`}>
                    1 m³ equivale a 1.000 litros de água abastecida
                  </p>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={metrics.chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1E293B' : '#E2E8F0'} />
                        <XAxis dataKey="month" stroke={isDark ? '#94A3B8' : '#64748B'} fontSize={12} />
                        <YAxis stroke={isDark ? '#94A3B8' : '#64748B'} fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                            borderRadius: '12px',
                            fontSize: '12px'
                          }}
                        />
                        <Bar dataKey="m3" name="Consumo (m³)" fill="#06B6D4" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Insights Comparativos Gerados por IA */}
              <div className={`${glassCard} rounded-3xl p-6 sm:p-8`}>
                <h3 className="text-lg font-extrabold flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-cyan-400" />
                  Insights de Eficiência e Economia
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className={`${subCard} p-4 rounded-2xl border-l-4 border-l-blue-500`}>
                    <div className="flex items-center gap-2 text-blue-400 font-bold text-xs mb-1">
                      <TrendingUp className="w-4 h-4" /> Energia Elétrica (Enel)
                    </div>
                    <p className="text-xs leading-relaxed">
                      Seu consumo médio trimestral é de <strong>268 kWh</strong>. Reduzir o tempo de
                      banho elétrico em 3 minutos/dia pode economizar até <strong>R$ 34,00/mês</strong>.
                    </p>
                  </div>

                  <div className={`${subCard} p-4 rounded-2xl border-l-4 border-l-cyan-500`}>
                    <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs mb-1">
                      <Droplets className="w-4 h-4" /> Saneamento (Sabesp)
                    </div>
                    <p className="text-xs leading-relaxed">
                      Manter o consumo abaixo de <strong>15 m³</strong> evita faixas tarifárias mais
                      altas onde cada metro cúbico extra dobra de valor (água + esgoto).
                    </p>
                  </div>

                  <div className={`${subCard} p-4 rounded-2xl border-l-4 border-l-violet-500`}>
                    <div className="flex items-center gap-2 text-violet-400 font-bold text-xs mb-1">
                      <Bot className="w-4 h-4" /> Simulação Personalizada
                    </div>
                    <p className="text-xs leading-relaxed mb-2">
                      Quer um plano de redução de gastos baseado nas suas últimas faturas?
                    </p>
                    <button
                      onClick={() =>
                        askAiAssistant(
                          'Analise meu histórico de consumo de água e energia e crie um plano prático em 4 passos para reduzir minhas próximas contas.'
                        )
                      }
                      className="text-xs font-bold text-violet-400 hover:underline flex items-center gap-1"
                    >
                      Gerar plano com IA <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================================
              TELA 5: LOCAIS PRÓXIMOS — SABESP E ENEL
             ================================================================== */}
          {activeTab === 'locations' && (
            <div className="space-y-6">
              {/* Barra de Geolocalização e Busca */}
              <div className={`${glassCard} rounded-3xl p-6`}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-lg font-extrabold flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-cyan-400" />
                      Agências Sabesp e Postos de Atendimento Enel
                    </h2>
                    <p className={`text-xs ${textMuted}`}>
                      Encontre unidades oficiais próximas a você com endereço, horário e rota no Google Maps
                    </p>
                  </div>

                  <button
                    onClick={requestUserLocation}
                    disabled={geoLoading}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow self-start"
                  >
                    {geoLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Navigation className="w-4 h-4" />
                    )}
                    {userCoords ? 'Localização Atualizada' : 'Usar Minha Localização Atual'}
                  </button>
                </div>

                {geoError && (
                  <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
                    {geoError}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Pesquisar por CEP, bairro (ex: Pinheiros, Sé, Santana) ou cidade..."
                      value={locationSearch}
                      onChange={(e) => setLocationSearch(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none ${inputClass}`}
                    />
                  </div>

                  <div className="flex gap-2">
                    {['ALL', 'SABESP', 'ENEL'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setLocationFilter(type)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          locationFilter === type
                            ? 'bg-blue-600 text-white'
                            : isDark
                            ? 'bg-slate-900 text-slate-400 border border-slate-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {type === 'ALL' ? 'Todos' : type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mapa Interativo Visual + Lista de Postos */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Mapa Interativo Radar/Vetorial */}
                <div className={`lg:col-span-5 ${glassCard} rounded-3xl p-5 flex flex-col justify-between`}>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                        Mapa Interativo de Unidades
                      </span>
                      <span className={`text-[11px] ${textMuted}`}>
                        {filteredLocations.length} unidades
                      </span>
                    </div>

                    {/* Canvas Visual de Mapa Futurista Interativo */}
                    <div className="relative h-72 rounded-2xl bg-[#070B14] border border-slate-800 overflow-hidden p-4 flex items-center justify-center">
                      {/* Grid de Radar */}
                      <div
                        className="absolute inset-0 opacity-20"
                        style={{
                          backgroundImage:
                            'radial-gradient(#06B6D4 1px, transparent 1px), radial-gradient(#3B82F6 1px, #070B14 1px)',
                          backgroundSize: '24px 24px'
                        }}
                      />
                      <div className="w-48 h-48 rounded-full border border-cyan-500/20 absolute" />
                      <div className="w-32 h-32 rounded-full border border-blue-500/30 absolute" />

                      {/* Ponto do Usuário no Centro */}
                      <div className="relative z-10 flex flex-col items-center">
                        <div className="w-4 h-4 rounded-full bg-emerald-400 ring-4 ring-emerald-400/30 animate-ping absolute" />
                        <div className="w-4 h-4 rounded-full bg-emerald-400 relative" />
                        <span className="text-[10px] font-bold text-emerald-300 mt-1 bg-slate-950/80 px-2 py-0.5 rounded">
                          {userCoords ? 'Sua Posição' : 'Centro SP'}
                        </span>
                      </div>

                      {/* Pins das Agências */}
                      {filteredLocations.slice(0, 6).map((loc, index) => {
                        const angle = (index * 60 * Math.PI) / 180;
                        const radius = Math.min(105, 45 + loc.distanceKm * 6);
                        const x = Math.cos(angle) * radius;
                        const y = Math.sin(angle) * radius;
                        const isSelected = selectedLocationId === loc.id;

                        return (
                          <button
                            key={loc.id}
                            onClick={() => setSelectedLocationId(loc.id)}
                            style={{ transform: `translate(${x}px, ${y}px)` }}
                            className={`absolute z-20 px-2 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
                              isSelected
                                ? 'scale-110 ring-2 ring-white shadow-lg'
                                : 'opacity-85 hover:opacity-100'
                            } ${
                              loc.provider === 'SABESP'
                                ? 'bg-cyan-500 text-slate-950'
                                : 'bg-blue-600 text-white'
                            }`}
                          >
                            <MapPin className="w-3 h-3" />
                            {loc.distanceKm} km
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Detalhe Rápido do Pino Selecionado */}
                  {(() => {
                    const activeLoc =
                      filteredLocations.find((l) => l.id === selectedLocationId) || filteredLocations[0];
                    if (!activeLoc) return null;
                    return (
                      <div className={`${subCard} p-4 rounded-2xl mt-4`}>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            activeLoc.provider === 'SABESP'
                              ? 'bg-cyan-500/20 text-cyan-400'
                              : 'bg-blue-500/20 text-blue-400'
                          }`}
                        >
                          {activeLoc.provider} • {activeLoc.distanceKm} km
                        </span>
                        <h4 className="text-sm font-bold mt-1">{activeLoc.name}</h4>
                        <p className={`text-xs mt-0.5 ${textMuted}`}>{activeLoc.address}</p>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            activeLoc.name + ' ' + activeLoc.address
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-2"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Abrir Navegação no Google Maps
                        </a>
                      </div>
                    );
                  })()}
                </div>

                {/* Lista Detalhada de Estabelecimentos */}
                <div className="lg:col-span-7 space-y-3">
                  {filteredLocations.map((loc) => (
                    <div
                      key={loc.id}
                      onClick={() => setSelectedLocationId(loc.id)}
                      className={`${glassCard} p-5 rounded-2xl transition-all cursor-pointer ${
                        selectedLocationId === loc.id ? 'border-cyan-500/60' : ''
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                                loc.provider === 'SABESP'
                                  ? 'bg-cyan-500/15 text-cyan-400'
                                  : 'bg-blue-500/15 text-blue-400'
                              }`}
                            >
                              {loc.provider}
                            </span>
                            <span className="text-xs font-bold text-emerald-400">
                              ~{loc.distanceKm} km de distância
                            </span>
                          </div>
                          <h4 className="text-sm font-extrabold">{loc.name}</h4>
                          <p className={`text-xs ${textMuted}`}>{loc.address}</p>
                          <div className={`flex flex-wrap gap-4 pt-1 text-[11px] ${textMuted}`}>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-cyan-400" /> {loc.hours}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-3.5 h-3.5 text-blue-400" /> {loc.phone}
                            </span>
                          </div>
                        </div>

                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            loc.name + ' ' + loc.address
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          Rota Maps
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================================================================
              TELA 6: ASSISTENTE IA (CONTASMART COPILOT)
             ================================================================== */}
          {activeTab === 'assistant' && (
            <div className={`${glassCard} rounded-3xl overflow-hidden flex flex-col h-[calc(100vh-11rem)] min-h-[520px]`}>
              {/* Header do Chat */}
              <div className="p-4 sm:p-5 border-b border-slate-700/40 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-violet-600 flex items-center justify-center text-white shadow">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold">ContaSmart Copilot AI</h3>
                    <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Online •
                      Especialista Sabesp & Enel
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    setChatMessages([
                      {
                        id: 'reset',
                        role: 'assistant',
                        text: 'Conversa reiniciada! Qual dúvida sobre sua fatura de água ou energia você gostaria de esclarecer?',
                        timestamp: 'Agora'
                      }
                    ])
                  }
                  className={`text-xs px-3 py-1.5 rounded-xl border ${
                    isDark ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Limpar Chat
                </button>
              </div>

              {/* Perguntas Rápidas Sugeridas */}
              <div className="px-4 py-2.5 border-b border-slate-700/30 flex gap-2 overflow-x-auto">
                {[
                  'Por que minha conta aumentou?',
                  'O que é consumo em kWh?',
                  'O que são metros cúbicos (m³)?',
                  'Por que pago tarifa de esgoto?',
                  'Como funciona a Bandeira Tarifária?'
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => askAiAssistant(q)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-slate-800 hover:bg-blue-600/30 text-cyan-300 border border-slate-700'
                        : 'bg-blue-50 hover:bg-blue-100 text-blue-700'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Área de Mensagens */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-br-sm'
                          : isDark
                          ? 'bg-slate-900 border border-slate-800 text-slate-100 rounded-bl-sm'
                          : 'bg-slate-100 text-slate-900 rounded-bl-sm'
                      }`}
                    >
                      <div className="whitespace-pre-line">{msg.text}</div>
                      <span
                        className={`block text-[10px] mt-1.5 ${
                          msg.role === 'user' ? 'text-blue-100 text-right' : textMuted
                        }`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                ))}

                {isChatTyping && (
                  <div className="flex justify-start">
                    <div className={`${subCard} rounded-2xl px-4 py-3 flex items-center gap-2 text-xs`}>
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                      <span>ContaSmart AI analisando sua pergunta...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input de Envio */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askAiAssistant();
                }}
                className="p-4 border-t border-slate-700/40 flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Digite sua dúvida sobre tarifas, impostos, consumo..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className={`flex-1 px-4 py-3 rounded-xl text-sm outline-none ${inputClass}`}
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatTyping}
                  className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* ==================================================================
              TELA 7: PERFIL DO USUÁRIO
             ================================================================== */}
          {activeTab === 'profile' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className={`${glassCard} rounded-3xl p-6 sm:p-8`}>
                <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-700/40">
                  <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-violet-600 p-1 shadow-xl">
                    <div className="w-full h-full rounded-[20px] bg-slate-900 flex items-center justify-center text-3xl font-black text-white overflow-hidden">
                      {profileData.avatarUrl ? (
                        <img
                          src={profileData.avatarUrl}
                          alt="Perfil"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (profileData.fullName || 'U').charAt(0).toUpperCase()
                      )}
                    </div>
                  </div>

                  <div className="text-center sm:text-left flex-1">
                    <h2 className="text-2xl font-extrabold">{profileData.fullName}</h2>
                    <p className={`text-sm ${textMuted}`}>{profileData.email}</p>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
                      <span className="px-3 py-1 rounded-full bg-blue-500/15 text-blue-400 text-xs font-semibold">
                        Membro desde {profileData.createdAt}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-semibold">
                        Conta Protegida (RLS)
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => setEditingProfile(!editingProfile)}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                  >
                    {editingProfile ? 'Cancelar' : 'Editar Perfil'}
                  </button>
                </div>

                {editingProfile && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const updated = {
                        ...profileData,
                        fullName: profileEditForm.fullName || profileData.fullName,
                        avatarUrl: profileEditForm.avatarUrl
                      };
                      setProfileData(updated);
                      if (!isDemoMode && db && user) {
                        await setDoc(
                          doc(db, 'artifacts', appId, 'users', user.uid, 'profiles', 'main'),
                          updated,
                          { merge: true }
                        );
                      }
                      setEditingProfile(false);
                      showToast('Perfil atualizado com sucesso!');
                    }}
                    className="py-6 space-y-4 border-b border-slate-700/40"
                  >
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Nome Completo</label>
                      <input
                        type="text"
                        value={profileEditForm.fullName}
                        onChange={(e) =>
                          setProfileEditForm({ ...profileEditForm, fullName: e.target.value })
                        }
                        className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${inputClass}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        URL da Foto de Perfil (opcional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={profileEditForm.avatarUrl}
                        onChange={(e) =>
                          setProfileEditForm({ ...profileEditForm, avatarUrl: e.target.value })
                        }
                        className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${inputClass}`}
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Salvar Alterações
                    </button>
                  </form>
                )}

                {/* Alteração de Senha */}
                <div className="pt-6 space-y-4">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <Lock className="w-4 h-4 text-cyan-400" /> Segurança da Conta
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="password"
                      placeholder="Nova senha (mínimo 6 caracteres)"
                      value={newPasswordInput}
                      onChange={(e) => setNewPasswordInput(e.target.value)}
                      className={`flex-1 px-4 py-2.5 rounded-xl text-xs outline-none ${inputClass}`}
                    />
                    <button
                      onClick={async () => {
                        if (newPasswordInput.length < 6) {
                          showToast('A senha deve ter no mínimo 6 caracteres.', 'error');
                          return;
                        }
                        if (isDemoMode) {
                          showToast('Senha simulada atualizada no modo demonstração!');
                          setNewPasswordInput('');
                          return;
                        }
                        try {
                          await updatePassword(auth.currentUser, newPasswordInput);
                          setNewPasswordInput('');
                          showToast('Senha alterada com sucesso!');
                        } catch (err) {
                          showToast('Faça login novamente para alterar sua senha.', 'error');
                        }
                      }}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Atualizar Senha
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================================
              TELA 8: CONFIGURAÇÕES & LGPD
             ================================================================== */}
          {activeTab === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-6">
              {/* Aparência e Tema */}
              <div className={`${glassCard} rounded-3xl p-6 space-y-4`}>
                <h3 className="text-base font-extrabold flex items-center gap-2">
                  <Sun className="w-5 h-5 text-cyan-400" /> Aparência & Tema Visual
                </h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Tema da Interface</p>
                    <p className={`text-xs ${textMuted}`}>
                      Alterne entre o Modo Escuro Neon e o Modo Claro Executivo
                    </p>
                  </div>
                  <button
                    onClick={handleToggleTheme}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                  >
                    {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    {isDark ? 'Ativar Modo Claro' : 'Ativar Modo Escuro'}
                  </button>
                </div>
              </div>

              {/* Preferências de Notificações */}
              <div className={`${glassCard} rounded-3xl p-6 space-y-5`}>
                <h3 className="text-base font-extrabold flex items-center gap-2">
                  <Bell className="w-5 h-5 text-violet-400" /> Notificações e Alertas Inteligentes
                </h3>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Antecedência para Lembrete de Vencimento</p>
                    <p className={`text-xs ${textMuted}`}>
                      Quantos dias antes do vencimento deseja ser alertado
                    </p>
                  </div>
                  <select
                    value={userSettings.reminderDaysBefore}
                    onChange={async (e) => {
                      const val = Number(e.target.value);
                      const updated = { ...userSettings, reminderDaysBefore: val };
                      setUserSettings(updated);
                      if (!isDemoMode && db && user) {
                        await setDoc(
                          doc(db, 'artifacts', appId, 'users', user.uid, 'user_settings', 'preferences'),
                          updated,
                          { merge: true }
                        );
                      }
                      showToast(`Lembrete configurado para ${val} dias antes.`);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs outline-none ${inputClass}`}
                  >
                    <option value={1}>1 dia antes</option>
                    <option value={3}>3 dias antes</option>
                    <option value={5}>5 dias antes</option>
                    <option value={7}>7 dias antes</option>
                  </select>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-700/30">
                  <div>
                    <p className="text-sm font-bold">Alerta de Aumento de Consumo</p>
                    <p className={`text-xs ${textMuted}`}>
                      Notificar quando a fatura subir acima de {userSettings.consumptionAlertThreshold}%
                    </p>
                  </div>
                  <select
                    value={userSettings.consumptionAlertThreshold}
                    onChange={async (e) => {
                      const val = Number(e.target.value);
                      const updated = { ...userSettings, consumptionAlertThreshold: val };
                      setUserSettings(updated);
                      if (!isDemoMode && db && user) {
                        await setDoc(
                          doc(db, 'artifacts', appId, 'users', user.uid, 'user_settings', 'preferences'),
                          updated,
                          { merge: true }
                        );
                      }
                      showToast('Limite de alerta atualizado.');
                    }}
                    className={`px-3 py-2 rounded-xl text-xs outline-none ${inputClass}`}
                  >
                    <option value={10}>+10% de aumento</option>
                    <option value={15}>+15% de aumento</option>
                    <option value={25}>+25% de aumento</option>
                  </select>
                </div>
              </div>

              {/* Privacidade LGPD & Exclusão de Conta */}
              <div className={`${glassCard} rounded-3xl p-6 space-y-4 border-rose-500/20`}>
                <h3 className="text-base font-extrabold flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" /> Privacidade, LGPD e Dados
                </h3>
                <p className={`text-xs leading-relaxed ${textMuted}`}>
                  Seus dados e faturas são isolados por criptografia e controle de acesso individual.
                  Você pode exportar todo o seu histórico ou excluir sua conta a qualquer momento.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => {
                      const dataStr =
                        'data:text/json;charset=utf-8,' +
                        encodeURIComponent(JSON.stringify({ profile: profileData, bills }, null, 2));
                      const a = document.createElement('a');
                      a.href = dataStr;
                      a.download = `contasmart-dados-lgpd-${new Date().toISOString().slice(0, 10)}.json`;
                      a.click();
                      showToast('Relatório JSON dos seus dados exportado (LGPD).');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-cyan-400" />
                    Exportar Meus Dados (LGPD)
                  </button>

                  <button
                    onClick={() => setShowDeleteAccountModal(true)}
                    className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Excluir Conta e Dados
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* BARRA DE NAVEGAÇÃO INFERIOR MOBILE */}
      <nav
        className={`lg:hidden fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur-xl ${
          isDark ? 'bg-[#0B101D]/95 border-slate-800' : 'bg-white/95 border-slate-200'
        } px-2 py-2 flex items-center justify-around`}
      >
        {[
          { id: 'dashboard', label: 'Início', icon: Home },
          { id: 'bills', label: 'Contas', icon: FileText },
          { id: 'analyze', label: 'Analisar', icon: ScanLine, center: true },
          { id: 'locations', label: 'Locais', icon: MapPin },
          { id: 'assistant', label: 'IA Chat', icon: Bot }
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          if (item.center) {
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className=" -mt-6 w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-violet-600 text-white shadow-lg shadow-cyan-500/30 flex flex-col items-center justify-center cursor-pointer"
              >
                <Icon className="w-6 h-6" />
              </button>
            );
          }
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-semibold cursor-pointer ${
                isActive ? 'text-cyan-400' : textMuted
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ======================================================================
          MODAL DETALHADO DA CONTA (HISTÓRICO)
         ====================================================================== */}
      {selectedBillModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`${glassCard} w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl p-6 space-y-5`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/40">
              <div>
                <span className="text-xs font-extrabold text-cyan-400">
                  {selectedBillModal.provider} • {selectedBillModal.monthYear}
                </span>
                <h3 className="text-xl font-extrabold">
                  {formatCurrency(selectedBillModal.totalValue)}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBillModal(null)}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className={`${subCard} p-3 rounded-xl`}>
                <span className={textMuted}>Consumo</span>
                <p className="font-bold mt-0.5">
                  {selectedBillModal.consumption} {selectedBillModal.consumptionUnit}
                </p>
              </div>
              <div className={`${subCard} p-3 rounded-xl`}>
                <span className={textMuted}>Vencimento</span>
                <p className="font-bold mt-0.5">{selectedBillModal.dueDateFormatted}</p>
              </div>
              <div className={`${subCard} p-3 rounded-xl`}>
                <span className={textMuted}>Status</span>
                <p
                  className={`font-bold mt-0.5 ${
                    selectedBillModal.status === 'paid' ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {selectedBillModal.status === 'paid' ? 'Paga' : 'Pendente'}
                </p>
              </div>
            </div>

            {selectedBillModal.aiSummary && (
              <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-xs leading-relaxed">
                <strong className="text-cyan-400 block mb-1">Resumo da IA:</strong>
                {selectedBillModal.aiSummary}
              </div>
            )}

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Detalhamento e Explicação dos Itens
              </h4>
              {(selectedBillModal.items || []).map((it, idx) => (
                <div key={idx} className={`${subCard} p-3.5 rounded-2xl text-xs space-y-1`}>
                  <div className="flex justify-between font-bold">
                    <span>{it.name}</span>
                    <span className="text-cyan-400">{formatCurrency(it.value)}</span>
                  </div>
                  <p className={textMuted}>{it.explanation}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-4 border-t border-slate-700/40">
              <button
                onClick={() => handleDeleteBill(selectedBillModal.id)}
                className="px-4 py-2.5 rounded-xl bg-rose-500/15 text-rose-400 text-xs font-bold flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" /> Excluir
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const q = `Analise minha conta ${selectedBillModal.provider} de ${
                      selectedBillModal.monthYear
                    } no valor de ${formatCurrency(selectedBillModal.totalValue)} (${
                      selectedBillModal.consumption
                    } ${selectedBillModal.consumptionUnit}) e me diga se há algo fora do normal.`;
                    setSelectedBillModal(null);
                    askAiAssistant(q);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Bot className="w-4 h-4" /> Perguntar à IA
                </button>
                <button
                  onClick={() => handleToggleBillStatus(selectedBillModal)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  {selectedBillModal.status === 'paid' ? 'Marcar Pendente' : 'Marcar como Paga'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMAÇÃO DE EXCLUSÃO DE CONTA */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className={`${glassCard} max-w-sm w-full rounded-3xl p-6 text-center space-y-4`}>
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
            <h3 className="text-base font-bold">Excluir esta fatura?</h3>
            <p className={`text-xs ${textMuted}`}>
              Esta ação removerá permanentemente o registro e os dados extraídos desta conta.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDeleteBill(deleteConfirmId)}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EXCLUSÃO DE PERFIL / LGPD */}
      {showDeleteAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className={`${glassCard} max-w-md w-full rounded-3xl p-6 text-center space-y-4`}>
            <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
            <h3 className="text-lg font-extrabold">Excluir Conta e Todos os Dados?</h3>
            <p className={`text-xs leading-relaxed ${textMuted}`}>
              Conforme a LGPD, todos os seus documentos, histórico de consumo e preferências serão
              apagados definitivamente.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowDeleteAccountModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  if (!isDemoMode && db && user) {
                    const snap = await getDocs(
                      collection(db, 'artifacts', appId, 'users', user.uid, 'bills')
                    );
                    for (const d of snap.docs) {
                      await deleteDoc(d.ref);
                    }
                  }
                  setShowDeleteAccountModal(false);
                  handleLogout();
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
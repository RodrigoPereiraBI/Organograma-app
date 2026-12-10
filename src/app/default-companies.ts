import { Company } from './companies';

/**
 * Default companies, from "Organigramas.docx" (2026-12-10). A browser with no saved data starts
 * with these; "Empresas padrão" adds back any that are missing. Several people at the top: the
 * draw.io virtual root ('__org__', not a person) named after the company.
 */
export const DEFAULT_COMPANIES: Company[] = [
  {
    name: 'CTT',
    root: {
      id: '__org__',
      name: 'CTT',
      role: '',
      children: [
        {
          id: 'nuno-matos',
          name: 'Nuno Matos',
          role: 'Global Director Digital & Business Development · CEO Locky',
        },
        {
          id: 'rui-saraiva',
          name: 'Rui Saraiva',
          role: 'IT Director',
          email: 'rui.p.saraiva@ctt.pt',
          children: [
            {
              id: 'hugo-noronha',
              name: 'Hugo Noronha',
              role: 'Director Iberian Platforms & Observability · Head of DevOps',
              email: 'hugo.c.noronha@ctt.pt',
              children: [
                {
                  id: 'johny-lima',
                  name: 'Johny Lima',
                  role: 'Observability Tech Lead',
                  email: 'johny.g.lima@ctt.pt',
                },
              ],
            },
            {
              id: 'edgar-rocha',
              name: 'Edgar Rocha',
              role: 'Head of Data & Analytics',
            },
            {
              id: 'carlos-machado-silva',
              name: 'Carlos Machado Silva',
              role: 'Head of AI',
            },
            {
              id: 'felipe-brito',
              name: 'Felipe Brito',
              role: 'Head of IT Products & Platforms',
            },
            {
              id: 'paulo-costa',
              name: 'Paulo Costa',
              role: 'Head of Cloud & Tooling',
              children: [
                {
                  id: 'paulo-medeiros',
                  name: 'Paulo Medeiros',
                  role: 'IT Service Manager',
                },
              ],
            },
            {
              id: 'elon-albuquerque',
              name: 'Elon Albuquerque',
              role: 'Head of Logistics Platforms',
            },
            {
              id: 'gustavo-gaspar',
              name: 'Gustavo Gaspar',
              role: 'Head of Digital & Low Code',
            },
          ],
        },
        {
          id: 'maria-joao-morais',
          name: 'Maria João Morais',
          role: 'Compras e Negociação IT',
          email: 'm.joao.morais@ctt.pt',
        },
        {
          id: 'claudia-serra',
          name: 'Cláudia Serra',
          role: 'Operação de reclamações',
        },
        {
          id: 'nelson-topete',
          name: 'Nelson Topete',
          role: 'Segurança',
        },
        {
          id: 'rui-sao-pedro',
          name: 'Rui São Pedro',
          role: 'Segurança',
        },
      ],
    },
  },
  {
    name: 'SLB',
    root: {
      id: 'paulo-martins',
      name: 'Paulo Martins',
      role: 'Diretor IT & Operações',
      email: 'paulo.j.martins@slbenfica.pt',
      children: [
        {
          id: 'alexandre-janeiro',
          name: 'Alexandre Janeiro',
          role: 'Head of Data & Cloud',
          email: 'alexandre.r.janeiro@slbenfica.pt',
        },
        {
          id: 'joao-paulo-ferreira',
          name: 'João Paulo Ferreira',
          role: 'Head of Cybersecurity, Security & SOC Operations',
          email: 'jpsferreira@slbenfica.pt',
          children: [
            {
              id: 'bruno-ramos',
              name: 'Bruno Ramos',
              role: 'Cybersecurity Manager',
              email: 'bruno.a.ramos@slbenfica.pt',
            },
            {
              id: 'vanessa',
              name: 'Vanessa',
              role: 'SOC',
            },
          ],
        },
        {
          id: 'ivan-leong',
          name: 'Ivan Leong',
          role: 'Rede',
        },
      ],
    },
  },
  {
    name: 'Instituto de Informática da Segurança Social',
    root: {
      id: 'carlos-amado',
      name: 'Carlos Amado',
      role: 'Diretor de IT',
      email: 'carlos.a.amado@seg-social.pt',
      children: [
        {
          id: 'nuno-zulmiro',
          name: 'Nuno Zulmiro',
          role: 'Diretor da Unidade de Infraestruturas e Comunicações',
          email: 'Nuno.Ferrer.Zulmiro@seg-social.pt',
        },
      ],
    },
  },
  {
    name: 'SIBS',
    root: {
      id: 'frederico-dias',
      name: 'Frederico Dias',
      role: 'IT Director Security',
      email: 'frederico.santos.dias@sibs.com',
      children: [
        {
          id: 'jose-ordaz',
          name: 'José Ordaz',
          role: 'Operações e Infraestrutura',
          email: 'jose.ordaz@sibs.com',
        },
        {
          id: 'pedro-reis',
          name: 'Pedro Reis',
          role: 'SOC Manager, Cyberdefense',
          email: 'pedro.nunes.reis@sibs.com',
        },
        {
          id: 'rui-carvalho',
          name: 'Rui Carvalho',
          role: 'IT Operations Realtime Processing Unit Manager',
          email: 'ruimcarvalho@sibs.com',
          children: [
            {
              id: 'rui-candeias',
              name: 'Rui Candeias',
              role: 'IT Operations Support Specialist',
            },
          ],
        },
        {
          id: 'rosinda-costa-duarte',
          name: 'Rosinda Costa Duarte',
          role: 'Head of BSS Development',
          email: 'rosinda.costa@sibs.com',
        },
      ],
    },
  },
  {
    name: 'Bankinter',
    root: {
      id: 'sara-vieira',
      name: 'Sara Vieira',
      role: 'CISO',
      email: 'sara.vieira@bankinter.com',
    },
  },
  {
    name: 'Bankinvest',
    root: {
      id: 'manuel-silva',
      name: 'Manuel Silva',
      role: 'IT Director',
      email: 'manuel.silva@bancoinvest.pt',
      children: [
        {
          id: 'duarte-stokes',
          name: 'Duarte Stokes',
          role: 'Chief Data Officer',
        },
        {
          id: 'cesar-azevedo',
          name: 'César Azevedo',
          role: 'DSI',
          email: 'cesar.azevedo@bancoinvest.pt',
        },
        {
          id: 'carlos-gomes',
          name: 'Carlos Gomes',
          role: 'DSI',
          email: 'alexandre.gomes@bancoinvest.pt',
        },
        {
          id: 'nuno-neves',
          name: 'Nuno Neves',
          role: '',
          email: 'nuno.neves@bancoinvest.pt',
        },
        {
          id: 'hugo-lopes',
          name: 'Hugo Lopes',
          role: '',
          email: 'hugo.lopes@bancoinvest.pt',
        },
        {
          id: 'pedro-silva',
          name: 'Pedro Silva',
          role: 'Network and System Administrator',
          email: 'pedro.silva@bancoinvest.pt',
        },
      ],
    },
  },
  {
    name: 'Banco de Investimento Global (BiG)',
    root: {
      id: '__org__',
      name: 'Banco de Investimento Global (BiG)',
      role: '',
      children: [
        {
          id: 'joaquim-pedro',
          name: 'Joaquim Pedro',
          role: 'Head of Data & Infra',
          email: 'joaquim.pedro@big.pt',
          children: [
            {
              id: 'nuno-neves',
              name: 'Nuno Neves',
              role: 'Head of Data Analytics',
            },
            {
              id: 'nuno-farraia',
              name: 'Nuno Farraia',
              role: 'IT',
              email: 'nuno.farraia@big.pt',
            },
          ],
        },
        {
          id: 'bruno-peixoto',
          name: 'Bruno Peixoto',
          role: 'CSO',
          email: 'bruno.peixoto@big.pt',
        },
      ],
    },
  },
  {
    name: 'Santander',
    root: {
      id: '__org__',
      name: 'Santander',
      role: '',
      children: [
        {
          id: 'alberto-magalhaes',
          name: 'Alberto Magalhães',
          role: 'Head of IT Management',
        },
        {
          id: 'carlos-santos-silva',
          name: 'Carlos Santos Silva',
          role: 'CISO / Fraude',
          email: 'carlos.santossilva@santander.pt',
        },
      ],
    },
  },
  {
    name: 'Unicre',
    root: {
      id: 'teresa-florencia',
      name: 'Teresa Florência',
      role: 'CISO',
      email: 'teresa.florencia@unicre.pt',
    },
  },
  {
    name: 'Banco Português de Gestão',
    root: {
      id: 'maria-alexandra-antunes',
      name: 'Maria Alexandra Antunes',
      role: 'Head of IT / Director',
      email: 'mantunes@bpg.pt',
    },
  },
  {
    name: 'Victória Seguros',
    root: {
      id: 'joao-borbinha',
      name: 'João Borbinha',
      role: 'IT Director',
      email: 'joao.borbinha@victoria-seguros.pt',
      children: [
        {
          id: 'marina-albuquerque',
          name: 'Marina Albuquerque',
          role: 'Responsável Infraestrutura',
          email: 'marina.albuquerque@victoria-seguros.pt',
        },
        {
          id: 'jose-apolinario',
          name: 'José Apolinário',
          role: 'Head of IT Project Development',
          email: 'jose.apolinario@victoria-seguros.pt',
        },
      ],
    },
  },
  {
    name: 'ACP',
    root: {
      id: '__org__',
      name: 'ACP',
      role: '',
      children: [
        {
          id: 'david-mota-veiga',
          name: 'David Mota Veiga',
          role: 'Infrastructure & Security Manager',
          email: 'david.veiga@acp.pt',
          children: [
            {
              id: 'mariana-correia',
              name: 'Mariana Correia',
              role: 'Analista Funcional',
            },
          ],
        },
        {
          id: 'joao-beleza',
          name: 'João Beleza',
          role: 'CISO',
        },
      ],
    },
  },
  {
    name: 'Plateform',
    root: {
      id: 'fernando-croca',
      name: 'Fernando Croca',
      role: 'Diretor de IT',
      email: 'fernando.croca@plateform.pt',
    },
  },
  {
    name: 'Grupo Wellow',
    root: {
      id: 'sonia-marques',
      name: 'Sónia Marques',
      role: 'CTO',
      email: 'sonia.marques@wellowgroup.com',
      children: [
        {
          id: 'bruno-costa',
          name: 'Bruno Costa',
          role: 'Senior IT Support & Security',
          email: 'bruno.costa@wellowgroup.com',
        },
      ],
    },
  },
  {
    name: 'Manpower',
    root: {
      id: 'david-nogueira',
      name: 'David Nogueira',
      role: 'Diretor de TI',
      email: 'david.nogueira@manpowergroup.pt',
    },
  },
  {
    name: 'Laso',
    root: {
      id: 'pedro-fatela',
      name: 'Pedro Fatela',
      role: 'IT Director',
      email: 'pfatela@laso.pt',
    },
  },
  {
    name: 'Renova',
    root: {
      id: 'cristina-maia',
      name: 'Cristina Maia',
      role: 'IT Director, Network & System Manager',
      email: 'cristina.maia@renova.pt',
      children: [
        {
          id: 'goncalo-estudante',
          name: 'Gonçalo Estudante',
          role: 'Network & Security',
          email: 'goncalo.estudante@renova.pt',
        },
        {
          id: 'paulo-sousa',
          name: 'Paulo Sousa',
          role: 'IT',
          email: 'paulo.sousa@renova.pt',
        },
      ],
    },
  },
  {
    name: "Domino's (Daufood)",
    root: {
      id: 'salome-barreira',
      name: 'Salomé Barreira',
      role: 'People & Central Services Director',
      email: 'salome.barreira@dominospizza.pt',
      children: [
        {
          id: 'carlos-andre',
          name: 'Carlos André',
          role: '',
          email: 'carlos.andre@dominospizza.pt',
        },
        {
          id: 'ivo-vacas',
          name: 'Ivo Vacas',
          role: 'CyberSecurity Global Manager',
          email: 'ivacas@daufood.com',
        },
      ],
    },
  },
  {
    name: 'Grupo Patricia Pilar',
    root: {
      id: '__org__',
      name: 'Grupo Patricia Pilar',
      role: '',
      children: [
        {
          id: 'joao-lucas',
          name: 'João Lucas',
          role: '',
          email: 'joao.lucas@patriciapilar.pt',
        },
        {
          id: 'sergio-costa',
          name: 'Sérgio Costa',
          role: '',
          email: 'sergio.costa@patriciapilar.pt',
        },
      ],
    },
  },
  {
    name: 'Miniclip',
    root: {
      id: 'vasco-martins',
      name: 'Vasco Martins',
      role: '',
      email: 'vasco.martins@miniclip.com',
    },
  },
  {
    name: 'GI Group',
    root: {
      id: '__org__',
      name: 'GI Group',
      role: '',
      children: [
        {
          id: 'vasco-leitao',
          name: 'Vasco Leitão',
          role: 'IT Director for Portugal',
          email: 'vasco.leitao@gigroupholding.com',
        },
        {
          id: 'nuno-sengo-croca',
          name: 'Nuno Sengo Croca',
          role: 'Care Senior Executive Manager',
        },
      ],
    },
  },
];

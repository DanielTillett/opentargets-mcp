import axios from 'axios';

axios.defaults.adapter = async config => {
  const { variables } = JSON.parse(config.data);
  if (variables.ensemblId === 'LONG') {
    const rows = Array.from({ length: 100 }, (_, i) => ({
      disease: { id: String(variables.offset * 100 + i) }, score: 0.1,
    }));
    return { config, data: { data: { target: {
      id: 'LONG', associatedDiseases: { count: 12000, rows },
    } } } };
  }
  if (variables.ensemblId === 'PAGED') {
    const rows = variables.offset === 0
      ? Array.from({ length: 100 }, (_, i) => ({ disease: { id: String(i) }, score: 0.1 }))
      : [{ disease: { id: 'match' }, score: 0.9 }];
    return { config, data: { data: { target: {
      id: 'PAGED', associatedDiseases: { count: 101, rows },
    } } } };
  }
  return { config, data: { data: process.env.EMPTY ? { target: {
    id: 'TEST', associatedDiseases: { rows: [], count: 0 },
  } } : {} } };
};

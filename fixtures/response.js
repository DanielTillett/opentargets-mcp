import axios from 'axios';

axios.defaults.adapter = async config => {
  const { variables } = JSON.parse(config.data);
  if (variables.efoId) return { config, data: { data: diseasePage(variables) } };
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

function diseasePage({ efoId, offset }) {
  if (efoId === 'MISSING') return {};
  const entry = (id, score) => ({
    target: { id, approvedSymbol: 'S' + id, approvedName: 'Name ' + id }, score,
  });
  const lowScores = Array.from({ length: 100 }, (_, i) => entry(String(offset * 100 + i), 0.1));
  const pages = {
    EMPTY: { count: 0, rows: [] },
    LONG: { count: 12000, rows: lowScores },
    PAGED: { count: 101, rows: offset === 0 ? lowScores : [entry('match', 0.9)] },
    // The provider reports more rows than it returns on the second page.
    CUT: { count: 150, rows: offset === 0 ? lowScores : [] },
  };
  return { disease: { id: efoId, name: 'Disease ' + efoId, associatedTargets: pages[efoId] } };
}

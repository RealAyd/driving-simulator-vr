// Machine-written, needs a native speaker's review (every file in this folder). Terms: ../GLOSSARY.md.
import type {Catalogue} from '../index';
import ui from './ui';
import tour from './tour';
import glossary from './glossary';
import decision from './decision';
import lessons from './lessons';
import spoken from './spoken';
import routes from './routes';

export const parts={tour,glossary,decision,lessons,spoken,routes};
const catalogue:Catalogue={ui,phrases:{...routes,...spoken,...lessons,...decision,...glossary,...tour}};
export default catalogue;

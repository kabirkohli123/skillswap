import { Filter } from 'bad-words';

const f = new Filter();
console.log(f.clean("This is absolute bullshit"));

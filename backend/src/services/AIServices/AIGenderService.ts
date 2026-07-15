export const inferGenderFromName = (name: string): "Masculino" | "Feminino" => {
  if (!name) return "Masculino";
  
  const firstName = name.split(" ")[0].toLowerCase();
  
  // Basic heuristic: names ending in 'a' are often feminine in Portuguese.
  // There are exceptions (e.g. Luca, Andrea in Italian but in BR usually Andréa).
  // This is a simple approximation since the system requires this field.
  
  const exceptionsMasculine = [
    "luca", "andrea", "batista", "lima", "silva"
  ];
  
  if (firstName.endsWith("a") && !exceptionsMasculine.includes(firstName)) {
    return "Feminino";
  }
  
  return "Masculino";
};

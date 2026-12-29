const{sqrt,hypot}=Math;Math.hypot=function(a,b,c){const n=arguments.length;return n===2?sqrt(a*a+b*b):n===3?sqrt(a*a+b*b+c*c):hypot(...arguments)};

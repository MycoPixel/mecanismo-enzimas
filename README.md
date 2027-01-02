# Enzimas en movimiento

Mecanismos catalíticos de enzimas del metabolismo, dibujados con flechas curvas.
El motor de dibujo y el formato vienen de [MycoPixel/Mecanismos](https://github.com/MycoPixel/Mecanismos).

Enzimas incluidas:

| Enzima | Ruta | EC |
| --- | --- | --- |
| Hexoquinasa (HK) | Glucólisis | 2.7.1.1 |
| Fosfoglucosa isomerasa (PGI) | Glucólisis | 5.3.1.9 |
| Fosfofructoquinasa 1 (PFK-1) | Glucólisis | 2.7.1.11 |
| Fructosa-bisfosfato aldolasa (clase I) | Glucólisis | 4.1.2.13 |
| Triosa fosfato isomerasa (TIM) | Glucólisis | 5.3.1.1 |
| Gliceraldehído 3-fosfato deshidrogenasa (GAPDH) | Glucólisis | 1.2.1.12 |
| Fosfoglicerato quinasa (PGK) | Glucólisis | 2.7.2.3 |
| Fosfoglicerato mutasa (PGAM, dependiente de 2,3-BPG) | Glucólisis | 5.4.2.11 |
| Enolasa | Glucólisis | 4.2.1.11 |
| Piruvato quinasa (PK) | Glucólisis | 2.7.1.40 |
| Lactato deshidrogenasa (LDH) | Fermentación | 1.1.1.27 |
| Piruvato deshidrogenasa (E1) | Oxidación del piruvato | 1.2.4.1 |
| Dihidrolipoil acetiltransferasa (E2) | Oxidación del piruvato | 2.3.1.12 |
| Dihidrolipoil deshidrogenasa (E3) | Oxidación del piruvato | 1.8.1.4 |
| Citrato sintasa | Ciclo de Krebs | 2.3.3.1 |
| Aconitasa | Ciclo de Krebs | 4.2.1.3 |
| Isocitrato deshidrogenasa | Ciclo de Krebs | 1.1.1.42 |

## Uso

Requiere Node 22.18 o superior.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # revisa que las flechas den moléculas posibles
npm run build    # deja el sitio en dist/
```

Para publicarla en Vercel, importa el repositorio. Vercel detecta Vite sin configuración.

## Agregar una enzima

1. Crea `src/enzymes/<nombre>/mechanism.ts`. Solo se dibuja la estructura inicial;
   cada etapa siguiente sale de aplicar las flechas a la anterior
   (`'o>c'`: un par libre forma un enlace; `'c=o>o'`: el par π pasa al oxígeno).
   Los residuos del sitio activo son átomos `el: 'R'` con `tag: 'Lys229'`.
2. Crea `src/enzymes/<nombre>/index.ts` con los pasos, textos (es/en), perfil de
   energía, notas, referencias y preguntas. `aldolase/` sirve de plantilla.
3. Regístrala en `src/enzymes/index.ts` y en `src/enzymes/mechanisms.ts`
   (la clave en este último debe ser el nombre de la carpeta).
4. Ejecuta `npm test`.

`npm test` comprueba valencias, caracteres y que cada paso apunte a un dibujo que
existe. No comprueba la estereoquímica ni que el mecanismo sea el correcto:
eso hay que revisarlo contra la literatura.

## Sobre los mecanismos

Son mecanismos propuestos; cada uno indica en la app sus fuentes y sus límites.
En la TIM se dibuja la vía clásica (His95 traslada el protón entre los oxígenos),
aunque no es la única que se ha propuesto. En la aldolasa, el papel de Tyr363 es
el menos establecido y las transferencias de protón mediadas por agua se dibujan
directas. Los diagramas de energía son cualitativos.

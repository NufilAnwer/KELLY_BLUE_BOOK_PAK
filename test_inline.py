import nbformat as nbf
from nbconvert.preprocessors import ExecutePreprocessor

nb = nbf.v4.new_notebook()
nb.metadata = {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}}
nb.cells = [
    nbf.v4.new_code_cell("""import os
os.environ['OPENBLAS_NUM_THREADS'] = '1'
from IPython.display import Image, display
display(Image('visualizations/01_price_distribution_raw_vs_log.png'))""")
]
ep = ExecutePreprocessor(timeout=60, kernel_name='python3')
ep.preprocess(nb, {})
print("Outputs count:", len(nb.cells[0].outputs))
if nb.cells[0].outputs:
    print("Output type:", nb.cells[0].outputs[0].output_type)
    if hasattr(nb.cells[0].outputs[0], 'data'):
        print("MIME types:", list(nb.cells[0].outputs[0].data.keys()))
